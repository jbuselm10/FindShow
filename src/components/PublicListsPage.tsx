import { useMemo } from 'react'
import { useTvAirDates } from '../hooks/useTvAirDates'
import { EpisodeDateCell, ListTableDateHead } from './EpisodeDateCell'
import { sortListItemsByName } from '../lib/sortLists'
import type { MediaType, PublicListProfile } from '../types'

type PublicListsPageProps = {
  query: string
  loading: boolean
  error: string | null
  results: PublicListProfile[]
  onBack: () => void
  onOpenTitle: (id: number, mediaType: MediaType) => void
}

function profileLabel(profile: PublicListProfile): string {
  return profile.firstName ? `${profile.firstName} · ${profile.email}` : profile.email
}

type PublicTitleRow = {
  id: number
  mediaType: MediaType
  name: string
  year: string | null
  providerNames: string
}

function PublicTitleTable({
  items,
  airDates,
  airDatesLoading,
  onOpenTitle,
}: {
  items: PublicTitleRow[]
  airDates: ReturnType<typeof useTvAirDates>['airDates']
  airDatesLoading: boolean
  onOpenTitle: (id: number, mediaType: MediaType) => void
}) {
  return (
    <div className="public-title-table-wrap">
      <table className="public-title-table">
        <thead>
          <tr>
            <th scope="col">Title</th>
            <ListTableDateHead longLabel="Last aired" shortLabel="Last" />
            <ListTableDateHead longLabel="Next episode" shortLabel="Next" />
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const dates = item.mediaType === 'tv' ? airDates[item.id] : null
            const datesLoading = item.mediaType === 'tv' && airDatesLoading && !dates
            return (
              <tr key={`${item.mediaType}-${item.id}-${item.name}`}>
                <td>
                  <button
                    type="button"
                    className="public-title-btn"
                    onClick={() => onOpenTitle(item.id, item.mediaType)}
                  >
                    {item.name}
                    {item.year ? ` (${item.year})` : ''}
                  </button>
                  {item.providerNames ? (
                    <span className="public-title-services">{item.providerNames}</span>
                  ) : null}
                </td>
                <td>
                  {item.mediaType === 'tv' ? (
                    <EpisodeDateCell info={dates?.lastEpisodeToAir} loading={datesLoading} />
                  ) : (
                    <span className="public-title-date">—</span>
                  )}
                </td>
                <td>
                  {item.mediaType === 'tv' ? (
                    <EpisodeDateCell info={dates?.nextEpisodeToAir} loading={datesLoading} />
                  ) : (
                    <span className="public-title-date">—</span>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export function PublicListsPage({
  query,
  loading,
  error,
  results,
  onBack,
  onOpenTitle,
}: PublicListsPageProps) {
  const trimmed = query.trim()
  const title = trimmed ? 'Search Other Shows' : 'All public shows'
  const subtitle = trimmed
    ? `Public lists matching “${trimmed}”.`
    : 'Everyone who shared public watching and to-watch titles.'

  const tvIds = useMemo(() => {
    const ids = new Set<number>()
    for (const profile of results) {
      for (const item of profile.watching) ids.add(item.id)
      for (const item of profile.toWatch) {
        if (item.mediaType === 'tv') ids.add(item.id)
      }
    }
    return [...ids]
  }, [results])

  const { airDates, airDatesLoading } = useTvAirDates(tvIds)

  const sortedResults = useMemo(() => {
    return [...results]
      .map((profile) => ({
        ...profile,
        watching: sortListItemsByName(profile.watching),
        toWatch: sortListItemsByName(profile.toWatch),
      }))
      .sort((a, b) => {
        const labelA = (a.firstName?.trim() || a.email).toLowerCase()
        const labelB = (b.firstName?.trim() || b.email).toLowerCase()
        return labelA.localeCompare(labelB)
      })
  }, [results])

  return (
    <section className="my-lists" aria-label={title}>
      <div className="my-lists-header panel">
        <div>
          <button type="button" className="back-button" onClick={onBack}>
            <span className="back-button-icon" aria-hidden="true">
              ←
            </span>
            Back to Home
          </button>
          <h2 className="panel-title">{title}</h2>
          <p className="status-line">{subtitle}</p>
        </div>
      </div>

      <div className="panel">
        {loading ? <p className="status-line">Loading public lists…</p> : null}
        {error ? (
          <p className="error-banner" role="alert">
            {error}
          </p>
        ) : null}
        {!loading && !error && sortedResults.length === 0 ? (
          <p className="status-line">
            {trimmed
              ? 'No public lists matched that email or first name.'
              : 'No one has shared public titles yet.'}
          </p>
        ) : null}
        {!loading && sortedResults.length > 0 ? (
          <div className="public-results">
            {sortedResults.map((profile) => {
              const watchingRows: PublicTitleRow[] = profile.watching.map((item) => ({
                id: item.id,
                mediaType: 'tv',
                name: item.name,
                year: item.year,
                providerNames: item.selectedProviders?.map((p) => p.name).join(', ') ?? '',
              }))
              const toWatchRows: PublicTitleRow[] = profile.toWatch.map((item) => ({
                id: item.id,
                mediaType: item.mediaType,
                name: item.name,
                year: item.year,
                providerNames: item.selectedProviders?.map((p) => p.name).join(', ') ?? '',
              }))

              return (
                <article key={profile.email} className="public-profile">
                  <h3 className="public-profile-name">{profileLabel(profile)}</h3>
                  {watchingRows.length > 0 ? (
                    <div className="public-section">
                      <p className="public-section-label">Currently Watching</p>
                      <PublicTitleTable
                        items={watchingRows}
                        airDates={airDates}
                        airDatesLoading={airDatesLoading}
                        onOpenTitle={onOpenTitle}
                      />
                    </div>
                  ) : null}
                  {toWatchRows.length > 0 ? (
                    <div className="public-section">
                      <p className="public-section-label">Movies and Shows to watch</p>
                      <PublicTitleTable
                        items={toWatchRows}
                        airDates={airDates}
                        airDatesLoading={airDatesLoading}
                        onOpenTitle={onOpenTitle}
                      />
                    </div>
                  ) : null}
                </article>
              )
            })}
          </div>
        ) : null}
      </div>
    </section>
  )
}