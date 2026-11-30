import { useMemo } from 'react'
import { useTvAirDates } from '../hooks/useTvAirDates'
import { formatAirCell } from '../lib/airDates'
import type { ListVisibility, MediaType, ToWatchItem, WatchingItem } from '../types'

type ListPageProps =
  | {
      mode: 'watching'
      email: string
      firstName?: string
      items: WatchingItem[]
      onFindNewShow: () => void
      onChangeEmail: () => void
      onRemoveEmailAndLists: () => void
      onSelect: (id: number, mediaType: MediaType) => void
      onRemove: (id: number, mediaType: MediaType) => void
    }
  | {
      mode: 'toWatch'
      email: string
      firstName?: string
      items: ToWatchItem[]
      onFindNewShow: () => void
      onChangeEmail: () => void
      onRemoveEmailAndLists: () => void
      onSelect: (id: number, mediaType: MediaType) => void
      onRemove: (id: number, mediaType: MediaType) => void
    }

function VisibilityBadge({ visibility }: { visibility: ListVisibility }) {
  return (
    <span
      className={`visibility-badge visibility-badge--${visibility}`}
      title={
        visibility === 'public'
          ? 'Visible when others search your email or first name'
          : 'Only visible when you open lists with your email'
      }
    >
      {visibility === 'public' ? 'Public' : 'Private'}
    </span>
  )
}

function airDateCells(
  mediaType: MediaType,
  id: number,
  airDates: ReturnType<typeof useTvAirDates>['airDates'],
  airDatesLoading: boolean,
) {
  if (mediaType !== 'tv') {
    return { last: '—', next: '—' }
  }
  const dates = airDates[id]
  if (airDatesLoading && !dates) {
    return { last: '…', next: '…' }
  }
  return {
    last: formatAirCell(dates?.lastEpisodeToAir),
    next: formatAirCell(dates?.nextEpisodeToAir),
  }
}

export function ListPage(props: ListPageProps) {
  const {
    mode,
    email,
    firstName,
    items,
    onFindNewShow,
    onChangeEmail,
    onRemoveEmailAndLists,
    onSelect,
    onRemove,
  } = props
  const title = mode === 'watching' ? 'Currently Watching' : 'Movies and Shows to watch'
  const empty =
    mode === 'watching'
      ? 'No shows yet. Find a TV show and add it with the services you use.'
      : 'Nothing saved yet. Find a movie or show and add it to this list.'
  const identity = firstName ? `${firstName} · ${email}` : email

  const tvIds = useMemo(() => {
    if (mode === 'watching') {
      return (items as WatchingItem[]).map((item) => item.id)
    }
    return (items as ToWatchItem[])
      .filter((item) => item.mediaType === 'tv')
      .map((item) => item.id)
  }, [items, mode])

  const { airDates, airDatesLoading } = useTvAirDates(tvIds)

  return (
    <section className="my-lists" aria-label={title}>
      <div className="my-lists-header panel">
        <div>
          <h2 className="panel-title">{title}</h2>
          <p className="status-line">
            Signed in as <strong>{identity}</strong>
          </p>
          <p className="status-line status-line--muted">
            New saves default to public. Choose Private when adding if you want to keep an item to yourself.
          </p>
        </div>
        <div className="my-lists-header-actions">
          <button type="button" className="landing-primary" onClick={onFindNewShow}>
            Find new show
          </button>
          <button type="button" className="landing-link" onClick={onChangeEmail}>
            Change email
          </button>
          <button type="button" className="landing-link landing-link--danger" onClick={onRemoveEmailAndLists}>
            Remove email &amp; lists
          </button>
        </div>
      </div>

      <div className="panel">
        {items.length === 0 ? (
          <p className="status-line">{empty}</p>
        ) : (
          <div className="public-title-table-wrap">
            <table className="public-title-table list-page-table">
              <thead>
                <tr>
                  <th scope="col">Title</th>
                  <th scope="col">Last aired</th>
                  <th scope="col">Next episode</th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {mode === 'watching'
                  ? (items as WatchingItem[]).map((item) => {
                      const { last, next } = airDateCells('tv', item.id, airDates, airDatesLoading)
                      return (
                        <tr key={`tv-${item.id}`}>
                          <td>
                            <div className="list-page-title-cell">
                              <button
                                type="button"
                                className="list-page-title-btn"
                                onClick={() => onSelect(item.id, 'tv')}
                              >
                                {item.posterUrl ? (
                                  <img
                                    className="history-poster"
                                    src={item.posterUrl}
                                    alt=""
                                    loading="lazy"
                                  />
                                ) : (
                                  <div
                                    className="history-poster history-poster--empty"
                                    aria-hidden="true"
                                  />
                                )}
                                <span className="list-page-title-text">
                                  <span className="history-name-row">
                                    <span className="history-name">{item.name}</span>
                                    <VisibilityBadge visibility={item.visibility ?? 'private'} />
                                  </span>
                                  {item.year ? (
                                    <span className="history-year">{item.year}</span>
                                  ) : null}
                                  {item.selectedProviders.length > 0 ? (
                                    <span className="history-providers" aria-label="Watching on">
                                      {item.selectedProviders.map((provider) => (
                                        <span
                                          key={provider.id}
                                          className="history-provider"
                                          title={provider.name}
                                        >
                                          {provider.logoUrl ? (
                                            <img
                                              src={provider.logoUrl}
                                              alt=""
                                              className="history-provider-logo"
                                            />
                                          ) : null}
                                          <span className="history-provider-name">{provider.name}</span>
                                        </span>
                                      ))}
                                    </span>
                                  ) : null}
                                </span>
                              </button>
                            </div>
                          </td>
                          <td className="public-title-date">{last}</td>
                          <td className="public-title-date">{next}</td>
                          <td className="list-page-actions">
                            <button
                              type="button"
                              className="history-remove"
                              aria-label={`Remove ${item.name} from currently watching`}
                              onClick={() => onRemove(item.id, 'tv')}
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      )
                    })
                  : (items as ToWatchItem[]).map((item) => {
                      const { last, next } = airDateCells(
                        item.mediaType,
                        item.id,
                        airDates,
                        airDatesLoading,
                      )
                      return (
                        <tr key={`${item.mediaType}-${item.id}`}>
                          <td>
                            <div className="list-page-title-cell">
                              <button
                                type="button"
                                className="list-page-title-btn"
                                onClick={() => onSelect(item.id, item.mediaType)}
                              >
                                {item.posterUrl ? (
                                  <img
                                    className="history-poster"
                                    src={item.posterUrl}
                                    alt=""
                                    loading="lazy"
                                  />
                                ) : (
                                  <div
                                    className="history-poster history-poster--empty"
                                    aria-hidden="true"
                                  />
                                )}
                                <span className="list-page-title-text">
                                  <span className="history-name-row">
                                    <span className="history-name">{item.name}</span>
                                    <VisibilityBadge visibility={item.visibility ?? 'private'} />
                                  </span>
                                  <span className="history-year">
                                    {[item.mediaType === 'tv' ? 'Show' : 'Movie', item.year]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </span>
                                  {item.selectedProviders?.length > 0 ? (
                                    <span className="history-providers" aria-label="Available on">
                                      {item.selectedProviders.map((provider) => (
                                        <span
                                          key={provider.id}
                                          className="history-provider"
                                          title={provider.name}
                                        >
                                          {provider.logoUrl ? (
                                            <img
                                              src={provider.logoUrl}
                                              alt=""
                                              className="history-provider-logo"
                                            />
                                          ) : null}
                                          <span className="history-provider-name">{provider.name}</span>
                                        </span>
                                      ))}
                                    </span>
                                  ) : null}
                                </span>
                              </button>
                            </div>
                          </td>
                          <td className="public-title-date">{last}</td>
                          <td className="public-title-date">{next}</td>
                          <td className="list-page-actions">
                            <button
                              type="button"
                              className="history-remove"
                              aria-label={`Remove ${item.name} from Movies and Shows to watch`}
                              onClick={() => onRemove(item.id, item.mediaType)}
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      )
                    })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}