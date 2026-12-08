import { CalendarPlus, Download } from 'lucide-react'
import { siteUrl } from '../data/site'
import type { ApiTvStation } from '../api'

export type CalendarMatch = {
  matchId: number
  competition: string
  home: string
  away: string
  kickoffAt: string | null
  tvStations?: ApiTvStation[]
}

function escapeCalendarText(value: string) {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
}

function formatUtcDate(date: Date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

function foldCalendarLine(line: string) {
  const folded: string[] = []
  const encoder = new TextEncoder()
  let current = ''
  let byteLength = 0

  for (const character of line) {
    const characterBytes = encoder.encode(character).length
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

function getEventDetails(match: CalendarMatch) {
  const stations = match.tvStations?.map((station) => station.name).filter(Boolean) || []

  return [
    `Competition: ${match.competition}`,
    'Stage/matchday: Not provided by the available fixture data.',
    `Where to Watch: ${stations.length ? stations.join(', ') : 'Check local listings.'}`,
    `More: ${siteUrl}`,
  ].join('\n')
}

function eventDates(match: CalendarMatch) {
  if (!match.kickoffAt) return null
  const start = new Date(match.kickoffAt)
  if (Number.isNaN(start.getTime())) return null
  return {
    start,
    end: new Date(start.getTime() + 2 * 60 * 60 * 1000),
  }
}

export default function CalendarActions({ match }: { match: CalendarMatch }) {
  const eventTime = eventDates(match)
  if (!eventTime) return null
  const { start, end } = eventTime

  const title = `${match.home} vs ${match.away} — ${match.competition}`
  const description = getEventDetails(match)
  const googleParams = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${formatUtcDate(start)}/${formatUtcDate(end)}`,
    details: description,
  })

  function downloadIcs() {
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//WomenLiveScores//Match Fixture//EN',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      `UID:match-${match.matchId}@womenlivescores.com`,
      `DTSTAMP:${formatUtcDate(new Date())}`,
      `DTSTART:${formatUtcDate(start)}`,
      `DTEND:${formatUtcDate(end)}`,
      `SUMMARY:${escapeCalendarText(title)}`,
      `DESCRIPTION:${escapeCalendarText(description)}`,
      `URL:${siteUrl}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'DESCRIPTION:Kick-off reminder',
      'TRIGGER:-PT30M',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR',
      '',
    ]
    const calendarText = lines.flatMap(foldCalendarLine).join('\r\n')
    const blob = new Blob([calendarText], { type: 'text/calendar;charset=utf-8' })
    const downloadUrl = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = downloadUrl
    anchor.download = `womenlivescores-match-${match.matchId}.ics`
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000)
  }

  return (
    <div className="flex items-center gap-3">
      <a
        href={`https://calendar.google.com/calendar/render?${googleParams}`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 text-[10px] text-gray-400 transition-colors hover:text-amber-200"
      >
        <CalendarPlus size={13} /> Add to Calendar
      </a>
      <button
        type="button"
        onClick={downloadIcs}
        className="inline-flex cursor-pointer items-center gap-1 text-[10px] text-gray-500 transition-colors hover:text-amber-200"
        aria-label={`Download calendar event for ${match.home} vs ${match.away}`}
      >
        <Download size={12} /> .ics
      </button>
    </div>
  )
}
