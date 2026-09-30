import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CoastMark } from '../components/ui/CoastMark'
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
import { areaMedia } from './guideMedia'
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

function resultCount(count: number, language: 'bg' | 'en') {
  return count + ' ' + (language === 'bg' ? (count === 1 ? '\u0440\u0435\u0437\u0443\u043b\u0442\u0430\u0442' : '\u0440\u0435\u0437\u0443\u043b\u0442\u0430\u0442\u0430') : (count === 1 ? 'result' : 'results'))
}

export function DiscoverPage({ selectedStops, onAddStop, routeStatus }: Props) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [openEntry, setOpenEntry] = useState<string | null>(null)
  const [showAll, setShowAll] = useState(false)
  const [showStatus, setShowStatus] = useState(false)
  const panelRef = useRef<HTMLElement | null>(null)
  const reducedMotion = useReducedMotion()
  const { language } = useLanguage()
  const text = useCopy()
  const view = readDiscoverView(searchParams.get('view'))
  const area = readAreaId(searchParams.get('area'))
  const query = searchParams.get('q')?.trim() ?? ''
  const results = query
    ? searchGuideEntries(query)
    : discoverEntries.filter((entry) => entry.view === view && (area === 'all' || entry.areaId === area))
  const visibleResults = showAll ? results : results.slice(0, 6)
  const activeEntry = visibleResults.find((entry) => entry.id === openEntry) ?? null
  const activeMedia = activeEntry?.view === 'areas' && activeEntry.areaId ? areaMedia[activeEntry.areaId] : null
  const activeTitle = activeEntry ? entryTitle(activeEntry, language) : ''
  const activeSaved = Boolean(activeEntry?.savePlace && selectedStops.some((stop) => stop.id === activeEntry.savePlace?.id))
  const countForView = (choice: DiscoverView) => discoverEntries.filter((entry) => entry.view === choice && (area === 'all' || entry.areaId === area)).length
  const countForArea = (choice: AreaId | 'all') => discoverEntries.filter((entry) => entry.view === view && (choice === 'all' || entry.areaId === choice)).length
  const availableViews = discoverViews.filter((choice) => choice !== view && countForView(choice) > 0)

  function clearSearch() {
    const next = new URLSearchParams(searchParams)
    next.delete('q')
    setSearchParams(next)
    setOpenEntry(null)
    setShowAll(false)
  }

  function toggleDetails(id: string) {
    if (openEntry === id) {
      setOpenEntry(null)
      return
    }
    setOpenEntry(id)
    window.requestAnimationFrame(() => {
      const panel = panelRef.current
      if (panel && panel.getBoundingClientRect().top > window.innerHeight - 100) {
        panel.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'start' })
        panel.focus({ preventScroll: true })
      }
    })
  }

  function closeDetails() {
    const id = activeEntry?.id
    setOpenEntry(null)
    if (id) window.requestAnimationFrame(() => document.getElementById(`guide-trigger-${id}`)?.focus())
  }

  return (
    <div className="guide-page guide-page--discover" data-page-path="/discover" data-no-translate>
      <header className="guide-page__intro">
        <div className="coast-container guide-page__intro-layout">
          <div><p className="guide-page__eyebrow">{text('discover.eyebrow')}</p>
          <h1>{text('discover.title')}</h1>
          <p>{text('discover.intro')}</p></div>
          <CoastMark className="guide-page__compass" />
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
          {discoverViews.map((choice) => {
            const count = countForView(choice)
            const label = text(('discover.' + choice) as CopyKey)
            return (
              <Link
                key={choice}
                className="guide-page__tab"
                to={discoverUrl(choice, area)}
                aria-current={view === choice ? 'page' : undefined}
                aria-label={!query && count === 0 ? label + ', ' + resultCount(0, language) : undefined}
                onClick={() => { setOpenEntry(null); setShowAll(false) }}
              >
                {label}
                {!query && count === 0 && <span className="guide-page__zero-count" aria-hidden="true">0</span>}
              </Link>
            )
          })}
        </nav>
        <p className="guide-page__label guide-page__filters-label">{text('discover.areaLabel')}</p>
        <nav className="guide-page__filters" aria-label={text('discover.areaLabel')}>
          {(['all', ...areaIds] as const).map((choice) => {
            const count = countForArea(choice)
            const label = choice === 'all' ? text('discover.allAreas') : text(('area.' + choice) as CopyKey)
            return (
              <Link
                key={choice}
                className="guide-page__filter"
                to={discoverUrl(view, choice)}
                aria-current={area === choice ? 'page' : undefined}
                aria-label={!query && count === 0 ? label + ', ' + resultCount(0, language) : undefined}
                onClick={() => { setOpenEntry(null); setShowAll(false) }}
              >
                {label}
                {!query && count === 0 && <span className="guide-page__zero-count" aria-hidden="true">0</span>}
              </Link>
            )
          })}
        </nav>

        {showStatus && routeStatus && <p className="guide-page__notice" role="status">{routeStatus}</p>}
        {selectedStops.length === 4 && <p className="guide-page__notice">{text('discover.limit')}</p>}

        <p className="guide-page__result-count" role="status">{resultCount(results.length, language)}</p>
        {results.length === 0 ? (
          <section className="guide-page__empty" aria-labelledby="discover-empty">
            <h2 id="discover-empty">{text(query ? 'discover.searchEmptyTitle' : 'discover.emptyTitle')}</h2>
            <p>{text(query ? 'discover.searchEmptyBody' : 'discover.emptyBody')}</p>
            <div className="guide-page__empty-actions">
              {query ? (
                <button type="button" className="guide-page__button" onClick={clearSearch}>{text('discover.clearSearch')}</button>
              ) : (
                <>
                  {area !== 'all' && (
                    <Link className="guide-page__link" to={discoverUrl(view, 'all')}>
                      {text('discover.clearArea')} <span>{resultCount(countForArea('all'), language)}</span>
                    </Link>
                  )}
                  {availableViews.map((choice) => (
                    <Link key={choice} className="guide-page__link guide-page__link--quiet" to={discoverUrl(choice, area)}>
                      {text(('discover.' + choice) as CopyKey)} <span>{resultCount(countForView(choice), language)}</span>
                    </Link>
                  ))}
                </>
              )}
            </div>
          </section>
        ) : (
          <>
            <div className="guide-page__grid" data-count={visibleResults.length} data-view={query ? 'search' : view}>
              {visibleResults.map((entry) => {
                const isOpen = activeEntry?.id === entry.id
                const title = entryTitle(entry, language)
                const media = entry.view === 'areas' && entry.areaId ? areaMedia[entry.areaId] : null
                return (
                  <article className={`guide-card${media ? ' guide-card--area' : ''}`} data-selected={isOpen} key={entry.id}>
                    {media && <div className="guide-card__photo" aria-hidden="true">
                      <img src={media.small} srcSet={`${media.small} ${media.smallWidth}w, ${media.large} ${media.width}w`}
                        sizes="(min-width: 1200px) 24vw, (min-width: 768px) 48vw, calc(100vw - 40px)"
                        width={media.width} height={media.height} loading="lazy" alt="" />
                    </div>}
                    <div className="guide-card__body">
                      <p className="guide-page__label">{entry.areaId ? text(`area.${entry.areaId}` as CopyKey) : text('discover.night')}</p>
                      <h2>{title}</h2>
                      <p>{localize(entry.summary, language)}</p>
                      <button id={`guide-trigger-${entry.id}`} type="button" className="guide-card__trigger"
                        aria-label={`${text(isOpen ? 'discover.closeDetails' : 'discover.details')}: ${title}`}
                        aria-expanded={isOpen} aria-controls={isOpen ? 'guide-detail-panel' : undefined}
                        onClick={() => toggleDetails(entry.id)}>
                        {text(isOpen ? 'discover.closeDetails' : 'discover.details')} <span aria-hidden="true">{isOpen ? '-' : '+'}</span>
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
            <div className="guide-detail-shell" inert={!activeEntry} aria-hidden={!activeEntry}>
              <AnimatePresence initial={false}>
                {activeEntry && (
                  <motion.section id="guide-detail-panel" ref={panelRef} tabIndex={-1}
                    className={`guide-detail guide-detail-panel${activeMedia ? '' : ' guide-detail-panel--text'}`}
                    aria-labelledby="guide-detail-title"
                    onKeyDown={(event) => { if (event.key === 'Escape') { event.preventDefault(); closeDetails() } }}
                    initial={reducedMotion ? false : { opacity: 0, y: 10, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: reducedMotion ? 0 : -8, height: 0, pointerEvents: 'none' }}
                    transition={{ duration: reducedMotion ? 0 : 0.3, ease: 'easeOut' }}>
                    {activeMedia && <div className="guide-detail-panel__photo" aria-hidden="true">
                      <AnimatePresence initial={false}>
                        <motion.img key={activeEntry.id} src={activeMedia.large}
                          srcSet={`${activeMedia.small} ${activeMedia.smallWidth}w, ${activeMedia.large} ${activeMedia.width}w`}
                          sizes="(min-width: 900px) 48vw, calc(100vw - 40px)"
                          width={activeMedia.width} height={activeMedia.height} loading="lazy" alt=""
                          initial={reducedMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                          transition={{ duration: reducedMotion ? 0 : 0.4 }} />
                      </AnimatePresence>
                    </div>}
                    <div className="guide-detail-panel__content">
                      <div className="guide-detail-panel__topline">
                        <p className="guide-page__label">{activeEntry.areaId ? text(`area.${activeEntry.areaId}` as CopyKey) : text('discover.viewLabel')}</p>
                        <button type="button" className="guide-detail-panel__close" onClick={closeDetails} aria-label={`${text('discover.closeDetails')}: ${activeTitle}`}>{text('discover.closeDetails')} <span aria-hidden="true">{'\u00d7'}</span></button>
                      </div>
                      <h2 id="guide-detail-title">{activeTitle}</h2>
                      <p className="guide-detail-panel__intro">{localize(activeEntry.summary, language)}</p>
                      <p>{localize(activeEntry.detail, language)}</p>
                      {activeEntry.areaStory?.fact && <p className="guide-detail-panel__fact">{localize(activeEntry.areaStory.fact, language)}</p>}
                      {activeEntry.areaStory && <>
                        <h3>{text('discover.activities')}</h3>
                        <ul>{activeEntry.areaStory.activities.map((activity) => <li key={activity.en}>{localize(activity, language)}</li>)}</ul>
                        <p><strong>{text('discover.goodFor')}:</strong> {localize(activeEntry.areaStory.forWhom, language)}</p>
                      </>}
                      <div className="guide-detail__actions">
                        {activeEntry.savePlace && <button type="button" className="guide-page__button"
                          disabled={activeSaved || selectedStops.length === 4}
                          onClick={() => { if (activeEntry.savePlace) { onAddStop(activeEntry.savePlace); setShowStatus(true) } }}>
                          {text(activeSaved ? 'discover.saved' : 'discover.save')}
                        </button>}
                        {activeEntry.planRhythm && <Link className="guide-page__link guide-page__link--quiet" to={`/plan?rhythm=${activeEntry.planRhythm}`}>{text('discover.openPlan')}</Link>}
                      </div>
                    </div>
                  </motion.section>
                )}
              </AnimatePresence>
            </div>
            {results.length > 6 && !showAll && <div className="guide-page__more"><button className="guide-page__button" type="button" onClick={() => setShowAll(true)}>{text('discover.showMore')}</button></div>}
          </>
        )}
      </div>
    </div>
  )
}
