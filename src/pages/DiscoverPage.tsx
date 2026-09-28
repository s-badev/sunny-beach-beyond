import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useCopy } from '../i18n/useCopy'
import { useLanguage } from '../i18n/useLanguage'
import {
  areaIds,
  discoverEntries,
  discoverViews,
  entryTitle,
  localize,
  readAreaId,
  readDiscoverView,
  searchGuideEntries,
  type AreaId,
  type DiscoverView,
} from '../lib/guideContent'
import type { CopyKey } from '../i18n/copy'
import type { SavedStop } from '../types'
import './GuidePages.css'

type Props = {
  selectedStops: SavedStop[]
  onAddStop: (place: SavedStop) => void
  routeStatus: string
}

function discoverUrl(view: DiscoverView, area: AreaId | 'all') {
  const params = new URLSearchParams({ view })
  if (area !== 'all') params.set('area', area)
  return `/discover?${params.toString()}`
}

export function DiscoverPage({ selectedStops, onAddStop, routeStatus }: Props) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [openEntry, setOpenEntry] = useState<string | null>(null)
  const [showAll, setShowAll] = useState(false)
  const [showStatus, setShowStatus] = useState(false)
  const { language } = useLanguage()
  const text = useCopy()
  const view = readDiscoverView(searchParams.get('view'))
  const area = readAreaId(searchParams.get('area'))
  const query = searchParams.get('q')?.trim() ?? ''
  const results = query
    ? searchGuideEntries(query)
    : discoverEntries.filter((entry) => entry.view === view && (area === 'all' || entry.areaId === area))
  const visibleResults = showAll ? results : results.slice(0, 6)

  function clearSearch() {
    const next = new URLSearchParams(searchParams)
    next.delete('q')
    setSearchParams(next)
    setOpenEntry(null)
    setShowAll(false)
  }

  return (
    <div className="guide-page" data-page-path="/discover" data-no-translate>
      <header className="guide-page__intro">
        <div className="coast-container">
          <h1>{text('discover.title')}</h1>
          <p>{text('discover.intro')}</p>
        </div>
      </header>
      <div className="coast-container guide-page__body">
        <form className="guide-search" role="search" onSubmit={(event) => {
          event.preventDefault()
          const value = String(new FormData(event.currentTarget).get('q') ?? '').trim()
          const next = new URLSearchParams(searchParams)
          if (value) next.set('q', value)
          else next.delete('q')
          setSearchParams(next)
          setOpenEntry(null)
          setShowAll(false)
        }}>
          <label htmlFor="guide-search-input">{text('discover.searchLabel')}</label>
          <div className="guide-search__row">
            <input id="guide-search-input" key={query} name="q" type="search" defaultValue={query} placeholder={text('discover.searchHint')} autoComplete="off" />
            <button type="submit" className="guide-page__button">{text('discover.searchButton')}</button>
          </div>
        </form>
        {query && <div className="guide-page__search-state"><p>{text('discover.searchResults')} <strong>{query}</strong></p><button type="button" className="guide-page__button guide-page__button--quiet" onClick={clearSearch}>{text('discover.clearSearch')}</button></div>}
        <div className="guide-page__topline">
          <p className="guide-page__label">{text('discover.viewLabel')}</p>
          <Link className="guide-page__link guide-page__link--quiet" to="/plan">
            {text('discover.toPlan')} · {text('discover.savedCount')}: {selectedStops.length}/4
          </Link>
        </div>
        <nav className="guide-page__tabs" aria-label={text('discover.viewLabel')}>
          {discoverViews.map((choice) => (
            <Link
              key={choice}
              className="guide-page__tab"
              to={discoverUrl(choice, area)}
              aria-current={view === choice ? 'page' : undefined}
              onClick={() => { setOpenEntry(null); setShowAll(false) }}
            >
              {text(`discover.${choice}` as CopyKey)}
            </Link>
          ))}
        </nav>
        <p className="guide-page__label guide-page__filters-label">{text('discover.areaLabel')}</p>
        <nav className="guide-page__filters" aria-label={text('discover.areaLabel')}>
          <Link className="guide-page__filter" to={discoverUrl(view, 'all')} aria-current={area === 'all' ? 'page' : undefined} onClick={() => { setOpenEntry(null); setShowAll(false) }}>
            {text('discover.allAreas')}
          </Link>
          {areaIds.map((choice) => (
            <Link key={choice} className="guide-page__filter" to={discoverUrl(view, choice)} aria-current={area === choice ? 'page' : undefined} onClick={() => { setOpenEntry(null); setShowAll(false) }}>
              {text(`area.${choice}` as CopyKey)}
            </Link>
          ))}
        </nav>

        {showStatus && routeStatus && <p className="guide-page__notice" role="status">{routeStatus}</p>}
        {selectedStops.length === 4 && <p className="guide-page__notice">{text('discover.limit')}</p>}

        {results.length === 0 ? (
          <section className="guide-panel" aria-labelledby="discover-empty">
            <h2 id="discover-empty">{text(query ? 'discover.searchEmptyTitle' : 'discover.emptyTitle')}</h2>
            <p>{text(query ? 'discover.searchEmptyBody' : 'discover.emptyBody')}</p>
            <div className="guide-card__actions">{query ? <button type="button" className="guide-page__button" onClick={clearSearch}>{text('discover.clearSearch')}</button> : <Link className="guide-page__link" to={discoverUrl(view, 'all')}>{text('discover.clearArea')}</Link>}</div>
          </section>
        ) : (
          <>
            <div className="guide-page__grid">
              {visibleResults.map((entry) => {
                const isOpen = openEntry === entry.id
                const isSaved = Boolean(entry.savePlace && selectedStops.some((stop) => stop.id === entry.savePlace?.id))
                const title = entryTitle(entry, language)
                return (
                  <article className="guide-card" key={entry.id}>
                    <p className="guide-page__label">{entry.areaId ? text(`area.${entry.areaId}` as CopyKey) : text('discover.night')}</p>
                    <h2>{title}</h2>
                    <p>{localize(entry.summary, language)}</p>
                    <div className="guide-card__actions">
                      <button type="button" className="guide-page__button guide-page__button--quiet" aria-expanded={isOpen} aria-controls={`guide-detail-${entry.id}`} onClick={() => setOpenEntry(isOpen ? null : entry.id)}>
                        {text(isOpen ? 'discover.closeDetails' : 'discover.details')}
                      </button>
                    </div>
                    <div id={`guide-detail-${entry.id}`} className="guide-detail" hidden={!isOpen}>
                      <p>{localize(entry.detail, language)}</p>
                      <div className="guide-detail__actions">
                        {entry.savePlace && (
                          <button
                            type="button"
                            className="guide-page__button"
                            disabled={isSaved || selectedStops.length === 4}
                            onClick={() => { if (entry.savePlace) { onAddStop(entry.savePlace); setShowStatus(true) } }}
                          >
                            {text(isSaved ? 'discover.saved' : 'discover.save')}
                          </button>
                        )}
                        {entry.planRhythm && <Link className="guide-page__link guide-page__link--quiet" to={`/plan?rhythm=${entry.planRhythm}`}>{text('discover.openPlan')}</Link>}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
            {results.length > 6 && !showAll && <div className="guide-page__more"><button className="guide-page__button" type="button" onClick={() => setShowAll(true)}>{text('discover.showMore')}</button></div>}
          </>
        )}
      </div>
    </div>
  )
}
