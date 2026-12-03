import { formatAirDateParts } from '../lib/airDates'
import type { TvEpisodeAirInfo } from '../types'

export function ListTableDateHead({ longLabel, shortLabel }: { longLabel: string; shortLabel: string }) {
  return (
    <th scope="col">
      <span className="table-head-label table-head-label--long">{longLabel}</span>
      <span className="table-head-label table-head-label--short" aria-hidden="true">
        {shortLabel}
      </span>
    </th>
  )
}

export function EpisodeDateCell({
  info,
  loading = false,
}: {
  info: TvEpisodeAirInfo | null | undefined
  loading?: boolean
}) {
  if (loading) return <span className="public-title-date">…</span>
  const { date, episode } = formatAirDateParts(info)
  return (
    <span className="public-title-date">
      <span className="air-date-primary">{date}</span>
      {episode ? <span className="air-date-ep">{episode}</span> : null}
    </span>
  )
}