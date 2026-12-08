import { useEffect, useMemo, useState } from 'react'
import { Check, Crown, MessageCircle, Trophy } from 'lucide-react'
import { getPotmVotes, voteForPotm, type ApiPotmCandidate, type ApiPotmSummary } from '../api'
import { siteUrl } from '../data/site'

const voterTokenKey = 'womenlivescores:potm:voter'

function getOrCreateVoterToken() {
  const savedToken = localStorage.getItem(voterTokenKey)
  if (savedToken && /^[a-f\d]{64}$/i.test(savedToken)) return savedToken

  const randomBytes = crypto.getRandomValues(new Uint8Array(32))
  const token = Array.from(randomBytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  localStorage.setItem(voterTokenKey, token)
  return token
}

function persistChoice(matchId: number, playerId: number) {
  localStorage.setItem(`womenlivescores:potm:match:${matchId}`, String(playerId))
}

function formatLeaderNames(leaders: ApiPotmCandidate[]) {
  return leaders.map((candidate) => `${candidate.name} (${candidate.teamName})`).join(', ')
}

export default function PlayerOfTheMatch({
  matchId,
  fixtureTitle,
  competition,
}: {
  matchId: number
  fixtureTitle: string
  competition: string
}) {
  const [summary, setSummary] = useState<ApiPotmSummary | null>(null)
  const [voterToken, setVoterToken] = useState<string | null>(null)
  const [selectedPlayerId, setSelectedPlayerId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [voteError, setVoteError] = useState<string | null>(null)
  const [copyMessage, setCopyMessage] = useState('')
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    let refreshing = false
    setSummary(null)
    setSelectedPlayerId(null)
    setVoterToken(null)
    setLoading(true)
    setLoadError(null)
    setVoteError(null)

    try {
      const token = getOrCreateVoterToken()
      if (active) setVoterToken(token)
      async function refreshSummary(initial = false) {
        if (refreshing) return
        refreshing = true
        try {
          const result = await getPotmVotes(matchId, token, controller.signal)
          if (!active) return
          setSummary(result)
          setSelectedPlayerId(result.myVotePlayerId)
          const selectionKey = `womenlivescores:potm:match:${matchId}`
          const storedValue = localStorage.getItem(selectionKey)
          if (result.myVotePlayerId !== null) {
            try {
              persistChoice(matchId, result.myVotePlayerId)
            } catch {
              setVoteError('Your vote is saved, but this browser could not store your selection.')
            }
          } else if (storedValue !== null) {
            localStorage.removeItem(selectionKey)
          }
          setLoadError(null)
        } catch (error: unknown) {
          if (error instanceof DOMException && error.name === 'AbortError') return
          const message = error instanceof Error ? error.message : 'Unable to load Player of the Match voting'
          if (active) {
            if (initial) setLoadError(message)
            else setVoteError(`Vote results could not refresh: ${message}`)
          }
        } finally {
          refreshing = false
          if (active && initial) setLoading(false)
        }
      }

      void refreshSummary(true)
      const intervalId = window.setInterval(() => void refreshSummary(), 30_000)
      return () => {
        active = false
        window.clearInterval(intervalId)
        controller.abort()
      }
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Browser storage is unavailable for voting')
      setLoading(false)
    }

    return () => {
      active = false
      controller.abort()
    }
  }, [matchId, retry])

  const groupedCandidates = useMemo(() => {
    if (!summary) return []
    const groups = new Map<string, { name: string; players: ApiPotmCandidate[] }>()
    for (const candidate of summary.candidates) {
      const key = candidate.teamId === null ? 'unassigned' : String(candidate.teamId)
      const group = groups.get(key) || { name: candidate.teamName, players: [] }
      group.players.push(candidate)
      groups.set(key, group)
    }
    return Array.from(groups.values())
  }, [summary])

  async function castVote(playerId: number) {
    if (!voterToken || selectedPlayerId !== null || submitting) return
    setSubmitting(true)
    setVoteError(null)

    try {
      const result = await voteForPotm(matchId, playerId, voterToken)
      setSummary(result)
      setSelectedPlayerId(result.myVotePlayerId)
      if (result.myVotePlayerId !== null) {
        try {
          persistChoice(matchId, result.myVotePlayerId)
        } catch {
          setVoteError('Your vote was saved, but this browser could not store your selection.')
        }
      }
    } catch (error) {
      try {
        const latest = await getPotmVotes(matchId, voterToken)
        setSummary(latest)
        setSelectedPlayerId(latest.myVotePlayerId)
        if (latest.myVotePlayerId !== null) {
          persistChoice(matchId, latest.myVotePlayerId)
          setVoteError('A vote from this browser was already recorded for this match.')
        } else {
          setVoteError(error instanceof Error ? error.message : 'Your vote could not be saved.')
        }
      } catch (refreshError) {
        setVoteError(refreshError instanceof Error
          ? refreshError.message
          : error instanceof Error ? error.message : 'Your vote could not be saved.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const leaders = summary?.leaders || []
  const leaderIds = new Set(leaders.map((candidate) => candidate.playerId))
  const resultIsVisible = selectedPlayerId !== null
  const leaderPercent = leaders[0]?.percentage ?? 0
  const shareSummary = summary && leaders.length > 0
    ? `Player of the Match — ${fixtureTitle} (${competition})\n${leaders.length > 1 ? 'Joint leaders' : 'Current leader'}: ${formatLeaderNames(leaders)} · ${leaderPercent}% of ${summary.totalVotes} votes.\n${siteUrl}`
    : ''
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(shareSummary)}`

  async function copyShareSummary() {
    try {
      await navigator.clipboard.writeText(shareSummary)
      setCopyMessage('Summary copied.')
    } catch {
      setCopyMessage('Could not copy the summary from this browser.')
    }
  }

  if (loading) {
    return (
      <section className="rounded-xl border border-emerald-100/10 bg-[#0b3025] p-4 sm:p-5" aria-label="Loading Player of the Match voting" aria-busy="true">
        <div className="h-4 w-48 animate-pulse rounded bg-emerald-100/10" />
        <div className="mt-4 h-10 animate-pulse rounded bg-emerald-100/[.05]" />
      </section>
    )
  }

  if (loadError) {
    return (
      <section className="rounded-xl border border-emerald-100/10 bg-[#0b3025] p-4 sm:p-5">
        <h3 className="text-sm font-semibold text-white">Player of the Match</h3>
        <p role="alert" className="mt-2 text-[10px] text-rose-200">{loadError}</p>
        <button
          type="button"
          onClick={() => setRetry((value) => value + 1)}
          className="mt-3 cursor-pointer text-[10px] text-amber-200 underline underline-offset-2"
        >
          Try again
        </button>
      </section>
    )
  }

  if (!summary) return null

  if (summary.candidates.length === 0) {
    return (
      <section className="rounded-xl border border-emerald-100/10 bg-[#0b3025] p-4 sm:p-5" aria-labelledby="potm-title">
        <h3 id="potm-title" className="text-sm font-semibold text-white">Player of the Match</h3>
        <p className="mt-2 text-[10px] leading-5 text-emerald-100/60">
          Voting isn&apos;t available for this match because player details are unavailable.
        </p>
      </section>
    )
  }

  return (
    <section className="rounded-xl border border-emerald-100/10 bg-[#0b3025] p-4 sm:p-5" aria-labelledby="potm-title">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 id="potm-title" className="flex items-center gap-2 text-sm font-semibold text-white">
            <Trophy size={15} className="text-amber-300" /> Player of the Match
          </h3>
          <p className="mt-1 text-[10px] text-emerald-100/50">Who stood out in this match?</p>
        </div>
        <span className="rounded-full bg-emerald-400/10 px-2.5 py-1 text-[10px] tabular-nums text-emerald-200/75">
          {summary.totalVotes.toLocaleString()} {summary.totalVotes === 1 ? 'vote' : 'votes'}
        </span>
      </div>

      {leaders.length > 0 && resultIsVisible && (
        <p className="mb-4 flex items-center gap-2 text-[10px] text-amber-100/80" aria-live="polite">
          <Crown size={13} className="shrink-0 text-amber-300" />
          {leaders.length > 1 ? 'Current joint leaders' : 'Current leader'}: {formatLeaderNames(leaders)}
        </p>
      )}

      <div className="space-y-4">
        {groupedCandidates.map((group) => (
          <div key={group.name}>
            <h4 className="mb-2 text-[9px] font-bold uppercase tracking-[.13em] text-emerald-100/50">{group.name}</h4>
            <div className="space-y-1.5">
              {group.players.map((candidate) => {
                const isSelected = selectedPlayerId === candidate.playerId
                const isLeader = leaderIds.has(candidate.playerId)
                return (
                  <button
                    key={candidate.playerId}
                    type="button"
                    onClick={() => void castVote(candidate.playerId)}
                    disabled={selectedPlayerId !== null || submitting || voterToken === null}
                    aria-pressed={isSelected}
                    className={`w-full cursor-pointer rounded-lg border px-3 py-2.5 text-left transition-colors disabled:cursor-default ${
                      isSelected
                        ? 'border-amber-300/55 bg-amber-300/[.07]'
                        : isLeader && resultIsVisible
                          ? 'border-amber-300/25 bg-emerald-950/25'
                          : 'border-emerald-100/[.08] bg-emerald-950/20 hover:border-emerald-100/20'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="min-w-0 flex-1 truncate text-[11px] font-medium text-emerald-50/90">{candidate.name}</span>
                      {candidate.isScorer && <span className="shrink-0 rounded bg-amber-300/10 px-1.5 py-0.5 text-[8px] text-amber-200">Goal</span>}
                      {candidate.isAssister && <span className="shrink-0 rounded bg-emerald-300/10 px-1.5 py-0.5 text-[8px] text-emerald-200">Assist</span>}
                      {isLeader && resultIsVisible && <Crown size={12} className="shrink-0 text-amber-300" aria-label="Current leader" />}
                      {isSelected && <Check size={13} className="shrink-0 text-amber-200" aria-label="Your vote" />}
                      {resultIsVisible && <span className="shrink-0 text-[10px] tabular-nums text-white">{candidate.percentage}%</span>}
                    </span>
                    {resultIsVisible && (
                      <span className="mt-2 block h-1 overflow-hidden rounded-full bg-emerald-950" aria-label={`${candidate.percentage}% of votes`}>
                        <span
                          className={`block h-full rounded-full transition-[width] duration-500 ${isLeader ? 'bg-amber-300' : 'bg-emerald-400/70'}`}
                          style={{ width: `${candidate.percentage}%` }}
                        />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {voteError && <p role="status" className="mt-3 text-[10px] text-amber-100/70">{voteError}</p>}
      {resultIsVisible && shareSummary && (
        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-emerald-100/10 pt-3">
          <a
            href={whatsappShareUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-[10px] text-emerald-200 transition-colors hover:text-amber-200"
          >
            <MessageCircle size={13} /> Share result
          </a>
          <button
            type="button"
            onClick={() => void copyShareSummary()}
            className="cursor-pointer text-[10px] text-gray-400 underline decoration-gray-600 underline-offset-2 transition-colors hover:text-white"
          >
            Copy summary
          </button>
          {copyMessage && <span role="status" className="text-[9px] text-gray-500">{copyMessage}</span>}
        </div>
      )}
    </section>
  )
}
