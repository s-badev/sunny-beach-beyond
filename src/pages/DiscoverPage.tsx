import { ArrowRight, Search } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useRef, type CSSProperties, type KeyboardEvent } from 'react'
import { Link, useLocation, useNavigate, useNavigationType, useSearchParams } from 'react-router-dom'
import { DiscoverDetailDialog } from '../components/ui/DiscoverDetailDialog'
import { subjectForEntry } from '../data/discoverMedia'
import { slotIdForEntry } from '../data/mediaSlots'
import { MediaSlot } from '../components/ui/MediaSlot'
import { ShorelineRail } from '../components/ui/ShorelineRail'
import { presentationMedia, southToNorth } from '../components/ui/discoverPresentation'
import { useMotionPreference } from '../components/ui/useMotionPreference'
import { useCopy } from '../i18n/useCopy'
import { AccentText } from '../components/ui/AccentText'
import { useLanguage } from '../i18n/useLanguage'
import { areaIds, discoverEntries, discoverViews, entryTitle, localize, readAreaId, readDiscoverView, searchGuideEntries, type AreaId, type DiscoverEntry, type DiscoverView } from '../lib/guideContent'
import { isSessionDialogEntry, markDialogEntry } from '../lib/navigationContext'
import { captureAreaPhoto, type AreaPhotoOrigin } from '../motion/areaDetailOpening'
import { captureCompactPhoto } from '../motion/compactDetailMotion'
import { playShorelinePrelude } from '../motion/shorelinePrelude'
import './GuidePages.css'
import './DiscoverPage.css'

function discoverUrl(view: DiscoverView, area: AreaId | 'all') {
  const params = new URLSearchParams({ view })
  if (area !== 'all') params.set('area', area)
  return '/discover?' + params
}

function discoverViewUrl(view: DiscoverView, query: string) {
  const params = new URLSearchParams({ view })
  if (query) params.set('q', query)
  return '/discover?' + params
}

// Places are compared within their area: consecutive records of one area form a group, in record order.
function placeGroups(entries: DiscoverEntry[]) {
  const groups: { areaId: AreaId; entries: DiscoverEntry[] }[] = []
  for (const entry of entries) {
    const areaId = entry.areaId ?? areaIds[0]
    if (groups.at(-1)?.areaId === areaId) groups.at(-1)!.entries.push(entry)
    else groups.push({ areaId, entries: [entry] })
  }
  return groups
}

type Layout = DiscoverView | 'search'
// Image frames per view (docs/design/GRAMMAR.md §2), each within what its photographs can bear.
const photoSizes: Record<Layout, string> = {
  areas: '(min-width: 768px) 560px, calc(100vw - 40px)',
  // 480 x 320 frames crop wide sources by height; the hint covers the 16:9 hero's 569 px cover width.
  beaches: '(min-width: 768px) 600px, calc(100vw - 40px)',
  places: '(min-width: 768px) 360px, 240px',
  night: '(min-width: 1024px) 276px, 78vw',
  search: '(min-width: 768px) 360px, 240px',
}

// The Beaches prelude plays on a fresh entry: the first Discover render of a document load that is not a
// Back/Forward restoration, an in-app push into Discover, or a view-control choice. Never on POP or filters.
let firstDiscoverRender = true
const documentLoadType = () => (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type

export function DiscoverPage() {
  const resultsScope = useRef<HTMLDivElement | null>(null)
  const resultAnimations = useRef(new Map<HTMLElement, Animation>())
  const reducedMotion = useMotionPreference()
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const navigationType = useNavigationType()
  const location = useLocation()
  const triggerRef = useRef<HTMLElement | null>(null)
  const photoOriginRef = useRef<AreaPhotoOrigin | null>(null)
  const pushedDetail = useRef<string | null>(null)
  const pendingPlan = useRef<{ to: string; origin: ReturnType<typeof planOrigin> } | null>(null)
  const { language } = useLanguage()
  const text = useCopy()
  const view = readDiscoverView(searchParams.get('view'))
  const area = readAreaId(searchParams.get('area'))
  const query = searchParams.get('q')?.trim() ?? ''
  const layout: Layout = query ? 'search' : view
  const filtered = query ? searchGuideEntries(query) : discoverEntries.filter(entry => entry.view === view && (area === 'all' || entry.areaId === area))
  const results = layout === 'beaches' ? southToNorth(filtered) : filtered
  const activeEntry = results.find(entry => entry.id === searchParams.get('detail')) ?? null
  const resultsKey = `${view}|${area}|${query}|${results.map(entry => entry.id).join(',')}`
  const previousResultsKey = useRef(resultsKey)
  const previousLayout = useRef<Layout | null>(null)
  const preludeFor = useRef<string | null>(null)
  const viewEntry = !!(location.state as { discoverViewEntry?: boolean } | null)?.discoverViewEntry

  const cancelResultAnimations = useCallback((except?: HTMLElement) => {
    for (const [card, animation] of resultAnimations.current) {
      if (card === except) continue
      animation.cancel()
      resultAnimations.current.delete(card)
    }
  }, [])

  // Beaches prelude (runs before the shared reveal so that it alone owns the rows on a fresh entry).
  useLayoutEffect(() => {
    const before = previousLayout.current
    previousLayout.current = layout
    const firstRender = firstDiscoverRender
    firstDiscoverRender = false
    if (layout !== 'beaches' || before === 'beaches' || reducedMotion || !resultsScope.current) return
    const fresh = before === null ? (firstRender ? documentLoadType() !== 'back_forward' : navigationType !== 'POP') : navigationType !== 'POP' && viewEntry
    const rail = resultsScope.current.querySelector<HTMLElement>('.shoreline-rail')
    if (!fresh || !rail) return
    preludeFor.current = resultsKey
    const stop = playShorelinePrelude(rail, [...resultsScope.current.querySelectorAll<HTMLElement>('.discover-result')], !matchMedia('(min-width: 1024px)').matches)
    return () => { stop(); preludeFor.current = null }
    // Only a change of layout (or of the motion preference, which cancels) restarts this decision.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout, reducedMotion])

  // The page's one reveal: visible results rise in briefly when the result set changes.
  useLayoutEffect(() => {
    const changed = previousResultsKey.current !== resultsKey
    previousResultsKey.current = resultsKey
    cancelResultAnimations()
    if (!changed || reducedMotion || !resultsScope.current || preludeFor.current === resultsKey) return

    let visibleIndex = 0
    for (const card of resultsScope.current.querySelectorAll<HTMLElement>('.discover-result')) {
      const bounds = card.getBoundingClientRect()
      if (bounds.bottom <= 0 || bounds.top >= window.innerHeight || bounds.right <= 0 || bounds.left >= window.innerWidth) continue
      try {
        const animation = card.animate(
          [{ opacity: .86, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 270, delay: Math.min(visibleIndex, 3) * 45, easing: 'ease-out', fill: 'both' },
        )
        resultAnimations.current.set(card, animation)
        void animation.finished.then(() => {
          if (resultAnimations.current.get(card) === animation) {
            resultAnimations.current.delete(card)
            animation.cancel()
          }
        }).catch(() => {})
        visibleIndex += 1
      } catch {
        // The CSS resting state stays visible if Web Animations are unavailable.
      }
    }
  }, [resultsKey, reducedMotion, language, cancelResultAnimations])

  useEffect(() => {
    const onResize = () => cancelResultAnimations()
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      cancelResultAnimations()
    }
  }, [cancelResultAnimations])

  useEffect(() => {
    if (!activeEntry) cancelResultAnimations()
  }, [activeEntry, cancelResultAnimations])

  const countForView = (choice: DiscoverView) => discoverEntries.filter(entry => entry.view === choice).length
  const countForArea = (choice: AreaId | 'all') => discoverEntries.filter(entry => entry.view === view && (choice === 'all' || entry.areaId === choice)).length
  const countLabel = (count: number) => count + ' ' + text(count === 1 ? 'discover.result' : 'discover.results')

  function setQuery(value: string) {
    const next = new URLSearchParams(searchParams)
    next.delete('detail')
    if (value) next.set('q', value)
    else next.delete('q')
    setSearchParams(next, { replace: true })
  }

  function planOrigin(focusId?: string) {
    const params = new URLSearchParams(searchParams)
    params.delete('detail')
    return { from: location.pathname + (params.size ? '?' + params : '') + location.hash,
      view, label: text(`discover.${view}`), scroll: { x: window.scrollX, y: window.scrollY }, focusId }
  }

  function goToPlan(to: string, focusId?: string) {
    const origin = planOrigin(focusId)
    if (activeEntry) {
      // Consume the modal's history entry before the single Plan push. Browser
      // Back from Plan must land on closed Discover, not reopen the dialog.
      pendingPlan.current = { to, origin }
      closeDetails()
    } else navigate(to, { state: origin })
  }

  useEffect(() => {
    if (!activeEntry && pendingPlan.current) {
      const { to, origin } = pendingPlan.current
      pendingPlan.current = null
      navigate(to, { state: origin })
    }
  }, [activeEntry, location.key, navigate])

  function closeDetails() {
    if (pushedDetail.current === searchParams.get('detail') || isSessionDialogEntry(location.state, planOrigin().from, searchParams.get('detail'))) {
      pushedDetail.current = null
      navigate(-1)
    } else {
      const next = new URLSearchParams(searchParams)
      next.delete('detail')
      setSearchParams(next, { replace: true })
    }
  }

  // View controls: links in one row; arrows, Home and End move focus between them.
  function onViewKey(event: KeyboardEvent<HTMLElement>) {
    const links = [...event.currentTarget.querySelectorAll<HTMLAnchorElement>('a')]
    const index = links.indexOf(document.activeElement as HTMLAnchorElement)
    const next = ({ ArrowRight: index + 1, ArrowDown: index + 1, ArrowLeft: index - 1, ArrowUp: index - 1, Home: 0, End: links.length - 1 } as Record<string, number>)[event.key]
    if (index < 0 || next === undefined) return
    event.preventDefault()
    links[(next + links.length) % links.length].focus()
  }

  // One result, one anatomy everywhere: photograph (or its placeholder at the same frame), then a small
  // spaced label, serif title, short description and the gold "Details →", on a plain field.
  function renderResult(entry: DiscoverEntry, headingLevel: 2 | 3, showLabel: boolean) {
    const title = entryTitle(entry, language)
    const media = presentationMedia(entry)
    const frame = media ? { '--ratio': `${media.width} / ${media.height}` } as CSSProperties : undefined
    return <button type="button" id={'guide-trigger-' + entry.id} className="discover-result" style={frame}
      aria-label={text('discover.details') + ': ' + title} aria-haspopup="dialog" aria-expanded={activeEntry?.id === entry.id}
      onClick={event => {
        triggerRef.current = event.currentTarget
        const openingAnimation = resultAnimations.current.get(event.currentTarget)
        openingAnimation?.pause()
        cancelResultAnimations(event.currentTarget)
        photoOriginRef.current = entry.areaStory ? captureAreaPhoto(event.currentTarget) : captureCompactPhoto(event.currentTarget)
        if (!photoOriginRef.current && openingAnimation) cancelResultAnimations()
        pushedDetail.current = entry.id
        const next = new URLSearchParams(searchParams)
        next.set('detail', entry.id)
        setSearchParams(next, { state: markDialogEntry(planOrigin().from, entry.id) })
      }}>
      <span className="discover-result__media"><MediaSlot media={media} subject={subjectForEntry(entry)} slotId={slotIdForEntry(entry)}
        animateLoad={!entry.areaStory} sizes={photoSizes[layout]} /></span>
      <span className="discover-result__body">
        {showLabel && <span className="discover-result__label">{entry.areaId ? text(`area.${entry.areaId}`) : text('discover.night')}</span>}
        <span className="discover-result__title" role="heading" aria-level={headingLevel}>{title}</span>
        <span className="discover-result__summary">{localize(entry.summary, language)}</span>
        <span className="discover-result__action">{text('discover.details')} <ArrowRight size={18} aria-hidden="true" /></span>
      </span>
    </button>
  }

  const labelled = area === 'all' || !!query
  const list = (entries: DiscoverEntry[], headingLevel: 2 | 3, showLabel: boolean) =>
    <ul className="discover-list" role="list">{entries.map(entry => <li key={entry.id}>{renderResult(entry, headingLevel, showLabel)}</li>)}</ul>

  return (
    <div className="guide-page guide-page--discover" data-layout={layout} data-page-path="/discover" data-no-translate>
      <header className="discover-intro">
        <div className="coast-container discover-intro__grid">
          <div className="discover-intro__text">
            <p className="discover-intro__eyebrow">{text('discover.eyebrow')}</p>
            <h1 key={text('discover.title')} className="motion-rise" style={{ animationDelay: '70ms' }}><AccentText value={text('discover.title')} word={text('discover.accentWord')} tone="dark" /></h1>
            <p className="discover-intro__lead">{text('discover.intro')}</p>
          </div>
          <div className="discover-intro__search">
            <form className="discover-search" role="search" onSubmit={event => {
              event.preventDefault()
              setQuery(String(new FormData(event.currentTarget).get('q') ?? '').trim())
            }}>
              <label className="discover-sr-only" htmlFor="guide-search-input">{text('discover.searchLabel')}</label>
              <Search size={18} aria-hidden="true" />
              <input id="guide-search-input" key={query} name="q" type="search" defaultValue={query} placeholder={text('discover.searchHint')} autoComplete="off" />
              <button type="submit" aria-label={text('discover.searchButton')}><ArrowRight size={20} aria-hidden="true" /></button>
            </form>
            <div className="discover-examples">
              {(['discover.exampleQuiet', 'discover.exampleOldTown', 'discover.exampleEvening'] as const).map(key => <Link key={key} replace to={'/discover?q=' + encodeURIComponent(text(key))}>{text(key)}</Link>)}
            </div>
          </div>
        </div>
      </header>
      <div className="discover-switch">
        <div className="coast-container">
          <div className="discover-controls__heading"><h2>{text('discover.viewLabel')}</h2><Link to="/plan" onClick={event => {
            if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); goToPlan('/plan') }
          }}>{text('discover.toPlan')} <ArrowRight size={17} aria-hidden="true" /></Link></div>
          <nav className="discover-views" aria-label={text('discover.viewLabel')} onKeyDown={onViewKey}>
            {discoverViews.map(choice => <Link key={choice} className="discover-view" data-view={choice} to={discoverViewUrl(choice, query)} state={{ discoverViewEntry: true }}
              aria-current={view === choice ? 'page' : undefined}>
              <span className="discover-view__name">{text(`discover.${choice}`)}</span><small>{countForView(choice)}<span className="discover-sr-only"> {text(countForView(choice) === 1 ? 'discover.result' : 'discover.results')}</span></small>
            </Link>)}
          </nav>
          {view !== 'areas' && <nav className="discover-areas" aria-label={text('discover.areaLabel')}>
            {(['all', ...areaIds] as const).map(choice => <Link key={choice} replace to={discoverUrl(view, choice)} aria-current={!query && area === choice ? 'page' : undefined}>
              {choice === 'all' ? text('discover.allAreas') : text(`area.${choice}`)}
            </Link>)}
          </nav>}
          {query && <div className="discover-search-state"><p>{text('discover.searchResults')} <strong>{query}</strong></p><button type="button" onClick={() => setQuery('')}>{text('discover.clearSearch')}</button></div>}
          <p className="discover-count" role="status">{countLabel(results.length)}</p>
        </div>
      </div>
      <div className="discover-field" data-layout={layout}>
        <div className="coast-container discover-body">
          {results.length === 0 ? <section className="discover-empty" aria-labelledby="discover-empty">
            <h2 id="discover-empty">{text(query ? 'discover.searchEmptyTitle' : 'discover.emptyTitle')}</h2>
            <p>{text(query ? 'discover.searchEmptyBody' : 'discover.emptyBody')}</p>
            <div>
              {query ? <button type="button" onClick={() => setQuery('')}>{text('discover.clearSearch')}</button> : <>
                {area !== 'all' && <Link replace to={discoverUrl(view, 'all')}>{text('discover.clearArea')} · {countLabel(countForArea('all'))}</Link>}
                {discoverViews.filter(choice => choice !== view && countForView(choice) > 0).map(choice => <Link key={choice} to={discoverViewUrl(choice, '')} state={{ discoverViewEntry: true }}>{text(`discover.${choice}`)} · {countLabel(countForView(choice))}</Link>)}
              </>}
            </div>
          </section> : <div ref={resultsScope} className="discover-results" data-count={results.length} data-view={layout}>
            {layout === 'areas' && list(results, 2, false)}
            {layout === 'beaches' && <div className="shoreline">
              <ShorelineRail entries={results.map(entry => ({ id: entry.id, title: entryTitle(entry, language) }))} />
              {list(results, 2, labelled)}
            </div>}
            {layout === 'places' && placeGroups(results).map(group => <section key={group.areaId} className="discover-place-group" aria-labelledby={'place-group-' + group.areaId}>
              <h2 id={'place-group-' + group.areaId}>{text(`area.${group.areaId}`)}</h2>
              {list(group.entries, 3, false)}
            </section>)}
            {layout === 'night' && list(results, 2, labelled)}
            {layout === 'search' && list(results, 2, true)}
          </div>}
        </div>
      </div>
      <DiscoverDetailDialog entry={activeEntry} view={view} onClose={closeDetails} onPlanNavigate={goToPlan} trigger={triggerRef} photoOriginRef={photoOriginRef} />
    </div>
  )
}
