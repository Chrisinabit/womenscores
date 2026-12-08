import { createHash } from 'node:crypto'
import { Router } from 'express'
import pool from '../db.js'

const router = Router()
const voteWindows = new Map()
const voteWindowMs = 15 * 60_000
const maximumVotesPerWindow = 12

const candidateQuery = `
  WITH match_context AS (
    SELECT id, league_id, home_team_id, away_team_id
    FROM matches
    WHERE id = $1
  ),
  candidate_sources AS (
    SELECT lineup.player_id, lineup.team_id, FALSE AS is_scorer, FALSE AS is_assister
    FROM match_lineups lineup
    WHERE lineup.match_id = $1
      AND lineup.player_id IS NOT NULL

    UNION ALL

    SELECT
      event.player_id,
      event.team_id,
      event.event_type IN ('goal', 'penalty', 'own_goal', '14', '15', '16') AS is_scorer,
      FALSE AS is_assister
    FROM match_events event
    WHERE event.match_id = $1
      AND event.player_id IS NOT NULL

    UNION ALL

    SELECT
      event.secondary_player_id,
      event.team_id,
      FALSE,
      event.event_type IN ('goal', 'penalty', '14', '16') AS is_assister
    FROM match_events event
    WHERE event.match_id = $1
      AND event.secondary_player_id IS NOT NULL

    UNION ALL

    SELECT stats.player_id, stats.team_id, FALSE, FALSE
    FROM player_season_stats stats
    JOIN match_context context ON context.league_id = stats.league_id
    JOIN leagues league ON league.id = stats.league_id
    WHERE stats.season_id = league.sportmonks_season_id
      AND stats.team_id IN (context.home_team_id, context.away_team_id)
      AND stats.appearances > 0
      AND NOT EXISTS (
        SELECT 1 FROM match_lineups lineup
        WHERE lineup.match_id = $1 AND lineup.player_id IS NOT NULL
      )
      AND NOT EXISTS (
        SELECT 1 FROM match_events event
        WHERE event.match_id = $1
          AND (event.player_id IS NOT NULL OR event.secondary_player_id IS NOT NULL)
      )

    UNION ALL

    SELECT vote.player_id, vote.team_id, FALSE, FALSE
    FROM match_potm_votes vote
    WHERE vote.match_id = $1
  ),
  candidates AS (
    SELECT
      player_id,
      MAX(team_id) AS team_id,
      BOOL_OR(is_scorer) AS is_scorer,
      BOOL_OR(is_assister) AS is_assister
    FROM candidate_sources
    GROUP BY player_id
  )
  SELECT
    candidates.player_id::int AS "playerId",
    COALESCE(player.common_name, player.name) AS name,
    candidates.team_id::int AS "teamId",
    COALESCE(team.name, 'Team unavailable') AS "teamName",
    candidates.is_scorer AS "isScorer",
    candidates.is_assister AS "isAssister",
    COUNT(vote.match_id)::int AS votes,
    BOOL_OR(vote.voter_token_hash = $2::char(64)) AS "hasMyVote"
  FROM candidates
  JOIN players player ON player.id = candidates.player_id
  LEFT JOIN teams team ON team.id = candidates.team_id
  LEFT JOIN match_potm_votes vote
    ON vote.match_id = $1
    AND vote.player_id = candidates.player_id
  GROUP BY
    candidates.player_id,
    candidates.team_id,
    player.common_name,
    player.name,
    team.name,
    candidates.is_scorer,
    candidates.is_assister
  ORDER BY
    CASE
      WHEN candidates.team_id = (SELECT home_team_id FROM match_context) THEN 0
      WHEN candidates.team_id = (SELECT away_team_id FROM match_context) THEN 1
      ELSE 2
    END,
    candidates.is_scorer DESC,
    candidates.is_assister DESC,
    name ASC
`

function positiveId(value) {
  const id = Number(value)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

function getVoterHash(request, required) {
  const token = request.get('x-voter-token')
  if (!token && !required) return null
  if (!token || !/^[a-f\d]{64}$/i.test(token)) return null
  return createHash('sha256').update(token.toLowerCase()).digest('hex')
}

function rateLimitResponse(voterHash, response) {
  const now = Date.now()
  const existing = voteWindows.get(voterHash)
  if (!existing || now - existing.startedAt >= voteWindowMs) {
    voteWindows.set(voterHash, { startedAt: now, count: 1 })
    if (voteWindows.size > 10_000) {
      for (const [hash, window] of voteWindows) {
        if (now - window.startedAt >= voteWindowMs) voteWindows.delete(hash)
      }
      while (voteWindows.size > 10_000) {
        voteWindows.delete(voteWindows.keys().next().value)
      }
    }
    return false
  }
  if (existing.count >= maximumVotesPerWindow) {
    response.set('Retry-After', String(Math.ceil((voteWindowMs - (now - existing.startedAt)) / 1000)))
    response.status(429).json({ error: 'Too many voting attempts. Try again later.' })
    return true
  }

  existing.count += 1
  if (voteWindows.size > 10_000) {
    for (const [hash, window] of voteWindows) {
      if (now - window.startedAt >= voteWindowMs) voteWindows.delete(hash)
    }
    while (voteWindows.size > 10_000) {
      voteWindows.delete(voteWindows.keys().next().value)
    }
  }
  return false
}

async function getFinishedMatch(matchId) {
  const { rows } = await pool.query(
    `SELECT id, status FROM matches WHERE id = $1 AND sportmonks_id IS NOT NULL`,
    [matchId],
  )
  return rows[0] || null
}

async function getPotmSummary(matchId, voterHash) {
  const { rows } = await pool.query(candidateQuery, [matchId, voterHash])
  const totalVotes = rows.reduce((total, candidate) => total + candidate.votes, 0)
  const candidates = rows.map((candidate) => ({
    ...candidate,
    playerId: Number(candidate.playerId),
    teamId: candidate.teamId === null ? null : Number(candidate.teamId),
    percentage: totalVotes > 0 ? Math.round(candidate.votes / totalVotes * 100) : 0,
    hasMyVote: Boolean(candidate.hasMyVote),
  }))
  const topVotes = Math.max(0, ...candidates.map((candidate) => candidate.votes))
  const leaders = topVotes > 0
    ? candidates.filter((candidate) => candidate.votes === topVotes)
    : []

  return {
    matchId,
    totalVotes,
    candidates,
    leader: leaders.length === 1 ? leaders[0] : null,
    leaders,
    myVotePlayerId: candidates.find((candidate) => candidate.hasMyVote)?.playerId ?? null,
  }
}

router.get('/:matchId/potm', async (request, response, next) => {
  const matchId = positiveId(request.params.matchId)
  if (!matchId) {
    response.status(400).json({ error: 'match id must be a positive integer' })
    return
  }

  const voterHash = getVoterHash(request, false)
  if (request.get('x-voter-token') && !voterHash) {
    response.status(400).json({ error: 'x-voter-token must be a 64-character hexadecimal token' })
    return
  }

  try {
    const match = await getFinishedMatch(matchId)
    if (!match) {
      response.status(404).json({ error: 'Match not found' })
      return
    }
    if (String(match.status).toLowerCase() !== 'finished') {
      response.status(409).json({ error: 'Player of the Match voting is available after full time' })
      return
    }

    response.json(await getPotmSummary(matchId, voterHash))
  } catch (error) {
    next(error)
  }
})

router.post('/:matchId/potm', async (request, response, next) => {
  const matchId = positiveId(request.params.matchId)
  const playerId = positiveId(request.body?.playerId)
  const voterHash = getVoterHash(request, true)

  if (!matchId) {
    response.status(400).json({ error: 'match id must be a positive integer' })
    return
  }
  if (!playerId) {
    response.status(400).json({ error: 'playerId must be a positive integer' })
    return
  }
  if (!voterHash) {
    response.status(400).json({ error: 'A valid x-voter-token header is required' })
    return
  }
  if (rateLimitResponse(voterHash, response)) return

  try {
    const match = await getFinishedMatch(matchId)
    if (!match) {
      response.status(404).json({ error: 'Match not found' })
      return
    }
    if (String(match.status).toLowerCase() !== 'finished') {
      response.status(409).json({ error: 'Player of the Match voting is available after full time' })
      return
    }

    const current = await getPotmSummary(matchId, voterHash)
    const candidate = current.candidates.find((item) => item.playerId === playerId)
    if (!candidate) {
      response.status(400).json({ error: 'That player is not available as a candidate for this match' })
      return
    }

    const { rows } = await pool.query(
      `
        INSERT INTO match_potm_votes (match_id, player_id, team_id, voter_token_hash)
        SELECT $1, $2, $3, $4
        FROM matches
        WHERE id = $1
          AND sportmonks_id IS NOT NULL
          AND LOWER(status) = 'finished'
        ON CONFLICT (match_id, voter_token_hash) DO NOTHING
        RETURNING player_id
      `,
      [matchId, playerId, candidate.teamId, voterHash],
    )
    if (rows.length === 0) {
      const existingVote = await pool.query(
        'SELECT player_id::int AS "playerId" FROM match_potm_votes WHERE match_id = $1 AND voter_token_hash = $2',
        [matchId, voterHash],
      )
      if (existingVote.rows.length > 0) {
        response.status(409).json({
          error: 'You have already voted for this match',
          playerId: existingVote.rows[0].playerId,
        })
      } else {
        response.status(409).json({ error: 'Player of the Match voting is available after full time' })
      }
      return
    }

    response.json(await getPotmSummary(matchId, voterHash))
  } catch (error) {
    next(error)
  }
})

export default router
