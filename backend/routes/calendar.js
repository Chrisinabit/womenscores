import { Router } from 'express'
import pool from '../db.js'

const router = Router()

function positiveId(value) {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return null
  const id = Number(value)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

function escapeCalendarText(value) {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
}

function formatUtcDate(value) {
  return new Date(value).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

function foldCalendarLine(line) {
  const folded = []
  let current = ''
  let byteLength = 0

  for (const character of line) {
    const characterBytes = Buffer.byteLength(character, 'utf8')
    if (byteLength + characterBytes > 75) {
      folded.push(current)
      current = ` ${character}`
      byteLength = characterBytes + 1
    } else {
      current += character
      byteLength += characterBytes
    }
  }

  folded.push(current)
  return folded
}

function calendarText(matches, calendarName) {
  const stamp = formatUtcDate(new Date())
  const events = matches.flatMap((match) => {
    const start = new Date(match.kickoffAt)
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000)
    const tvStations = Array.isArray(match.tvStations)
      ? match.tvStations.map((station) => station?.name).filter(Boolean)
      : []
    const description = [
      `Competition: ${match.competition}`,
      'Stage/matchday: Not provided by the available fixture data',
      `Where to Watch: ${tvStations.length > 0 ? tvStations.join(', ') : 'Check local listings'}`,
      'More: https://womenlivescores.com',
    ].join('\n')

    return [
      'BEGIN:VEVENT',
      `UID:match-${match.matchId}@womenlivescores.com`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${formatUtcDate(start)}`,
      `DTEND:${formatUtcDate(end)}`,
      `SUMMARY:${escapeCalendarText(`${match.homeTeam} vs ${match.awayTeam} — ${match.competition}`)}`,
      `DESCRIPTION:${escapeCalendarText(description)}`,
      'URL:https://womenlivescores.com',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'DESCRIPTION:Kick-off reminder',
      'TRIGGER:-PT30M',
      'END:VALARM',
      'END:VEVENT',
    ]
  })

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//WomenLiveScores//Fixtures//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeCalendarText(calendarName)}`,
    ...events,
    'END:VCALENDAR',
    '',
  ]

  return lines.flatMap(foldCalendarLine).join('\r\n')
}

router.get('/', async (request, response, next) => {
  const rawLeagueId = request.query.leagueId
  const rawTeamId = request.query.teamId
  const leagueId = rawLeagueId === undefined ? null : positiveId(rawLeagueId)
  const teamId = rawTeamId === undefined ? null : positiveId(rawTeamId)

  if ((rawLeagueId !== undefined && !leagueId) || (rawTeamId !== undefined && !teamId)) {
    response.status(400).json({ error: 'leagueId and teamId must be positive integers' })
    return
  }
  if (!leagueId && !teamId) {
    response.status(400).json({ error: 'Provide a leagueId or teamId to subscribe to fixtures' })
    return
  }

  const conditions = [
    "LOWER(m.status) = 'scheduled'",
    'm.kickoff_at >= NOW()',
    'm.sportmonks_id IS NOT NULL',
    'l.sportmonks_id IS NOT NULL',
    'home_team.sportmonks_id IS NOT NULL',
    'away_team.sportmonks_id IS NOT NULL',
  ]
  const values = []
  let teamParameterIndex = null

  if (leagueId) {
    values.push(leagueId)
    conditions.push(`m.league_id = $${values.length}`)
  }
  if (teamId) {
    values.push(teamId)
    teamParameterIndex = values.length
    conditions.push(`(m.home_team_id = $${values.length} OR m.away_team_id = $${values.length})`)
  }

  const selectedTeamNameExpression = teamId
    ? `CASE WHEN m.home_team_id = $${teamParameterIndex} THEN home_team.name ELSE away_team.name END`
    : 'NULL'

  try {
    const { rows } = await pool.query(
      `
        SELECT
          m.id::text AS "matchId",
          m.kickoff_at AS "kickoffAt",
          l.name AS competition,
          home_team.name AS "homeTeam",
          away_team.name AS "awayTeam",
          ${selectedTeamNameExpression} AS "selectedTeamName",
          m.tv_stations AS "tvStations"
        FROM matches m
        JOIN leagues l ON l.id = m.league_id
        JOIN teams home_team ON home_team.id = m.home_team_id
        JOIN teams away_team ON away_team.id = m.away_team_id
        WHERE ${conditions.join('\n          AND ')}
        ORDER BY m.kickoff_at ASC, m.id ASC
      `,
      values,
    )

    const name = teamId
      ? `${rows[0]?.selectedTeamName || 'Team'} fixtures`
      : `${rows[0]?.competition || 'Competition'} fixtures`
    response
      .set('Content-Type', 'text/calendar; charset=utf-8')
      .set('Cache-Control', 'public, max-age=300')
      .send(calendarText(rows, name))
  } catch (error) {
    next(error)
  }
})

export default router
