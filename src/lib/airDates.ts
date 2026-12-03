import type { TvEpisodeAirInfo } from '../types'

export function formatAirDateParts(info: TvEpisodeAirInfo | null | undefined): {
  date: string
  episode: string | null
} {
  if (!info?.airDate) return { date: '—', episode: null }
  const parsed = new Date(`${info.airDate}T12:00:00`)
  const date = Number.isNaN(parsed.getTime())
    ? info.airDate
    : parsed.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: '2-digit' })
  const episode =
    info.seasonNumber != null && info.episodeNumber != null
      ? `S${info.seasonNumber}E${info.episodeNumber}`
      : null
  return { date, episode }
}

export function formatAirCell(info: TvEpisodeAirInfo | null | undefined): string {
  const { date, episode } = formatAirDateParts(info)
  return episode ? `${date} ${episode}` : date
}