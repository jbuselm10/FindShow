import type { AppView } from '../navigation'

type SiteNavProps = {
  activeView: AppView
  onHome: () => void
  onWatching: () => void
  onToWatch: () => void
}

export function SiteNav({ activeView, onHome, onWatching, onToWatch }: SiteNavProps) {
  return (
    <nav className="site-nav" aria-label="Primary">
      <button
        type="button"
        className={`site-nav-link${activeView === 'landing' ? ' is-active' : ''}`}
        onClick={onHome}
        aria-current={activeView === 'landing' ? 'page' : undefined}
        aria-label="Home"
      >
        <span className="site-nav-label site-nav-label--long">Home</span>
        <span className="site-nav-label site-nav-label--short" aria-hidden="true">
          Home
        </span>
      </button>
      <button
        type="button"
        className={`site-nav-link${activeView === 'watching' ? ' is-active' : ''}`}
        onClick={onWatching}
        aria-current={activeView === 'watching' ? 'page' : undefined}
        aria-label="Currently Watching"
      >
        <span className="site-nav-label site-nav-label--long">Currently Watching</span>
        <span className="site-nav-label site-nav-label--short" aria-hidden="true">
          Watching
        </span>
      </button>
      <button
        type="button"
        className={`site-nav-link${activeView === 'toWatch' ? ' is-active' : ''}`}
        onClick={onToWatch}
        aria-current={activeView === 'toWatch' ? 'page' : undefined}
        aria-label="Movies and Shows to watch"
      >
        <span className="site-nav-label site-nav-label--long">Movies and Shows to watch</span>
        <span className="site-nav-label site-nav-label--short" aria-hidden="true">
          To watch
        </span>
      </button>
    </nav>
  )
}
