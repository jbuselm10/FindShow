import type { TvEpisodeAirInfo } from '../types'

export function formatAirCell(info: TvEpisodeAirInfo | null | undefined): string {
  if (!info?.airDate) return '—'
  const parsed = new Date(`${info.airDate}T12:00:00`)
  const dateLabel = Number.isNaN(parsed.getTime())
    ? info.airDate
    : parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  const ep =
    info.seasonNumber != null && info.episodeNumber != null
      ? `S${info.seasonNumber}E${info.episodeNumber}`
      : null
  return ep ? `${dateLabel} (${ep})` : dateLabel
}