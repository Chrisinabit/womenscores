import { CalendarDays, Copy, ExternalLink } from 'lucide-react'
import { useState } from 'react'
import { getCalendarFeedUrl } from '../api'

export default function CalendarFeedSubscribe({
  leagueId,
  teamId,
  label,
}: {
  leagueId: number
  teamId?: number | null
  label: string
}) {
  const [copyMessage, setCopyMessage] = useState('')
  const feedUrl = getCalendarFeedUrl(leagueId, teamId || undefined)
  const webcalUrl = feedUrl.replace(/^https?:/, 'webcal:')

  async function copyFeedUrl() {
    try {
      await navigator.clipboard.writeText(feedUrl)
      setCopyMessage('Calendar feed URL copied.')
    } catch {
      setCopyMessage('Could not copy automatically. Use “Open feed” to copy the URL from your browser.')
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border border-emerald-400/15 bg-[#08281f]/60 px-3 py-2.5">
      <span className="inline-flex items-center gap-2 text-[10px] text-gray-300">
        <CalendarDays size={13} className="text-amber-300" />
        Subscribe to {label} calendar
      </span>
      <a
        href={webcalUrl}
        className="inline-flex items-center gap-1.5 text-[10px] font-medium text-emerald-200 transition-colors hover:text-amber-200"
      >
        Subscribe <ExternalLink size={12} />
      </a>
      <a
        href={feedUrl}
        target="_blank"
        rel="noreferrer"
        className="text-[10px] text-gray-500 underline decoration-gray-600 underline-offset-2 hover:text-white"
      >
        Open feed
      </a>
      <button
        type="button"
        onClick={() => void copyFeedUrl()}
        className="inline-flex cursor-pointer items-center gap-1 text-[10px] text-gray-500 transition-colors hover:text-white"
      >
        <Copy size={11} /> Copy URL
      </button>
      {copyMessage && <span role="status" className="w-full text-[9px] text-gray-500">{copyMessage}</span>}
    </div>
  )
}
