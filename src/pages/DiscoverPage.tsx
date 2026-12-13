import { ArrowRight, Search } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent } from 'react'
import { Link, useLocation, useNavigate, useNavigationType, useSearchParams } from 'react-router-dom'
import { DiscoverDetailDialog } from '../components/ui/DiscoverDetailDialog'
import { discoverHero } from '../data/discoverMedia'
import { slotIdForEntry } from '../data/mediaSlots'
import { MediaSlot } from '../components/ui/MediaSlot'
import { ShorelineRail } from '../components/ui/ShorelineRail'
import { northToSouth, presentationMedia, shorelineDesktopQuery, southToNorth } from '../components/ui/discoverPresentation'
import { useMotionPreference } from '../components/ui/useMotionPreference'
import { useCopy } from '../i18n/useCopy'
import { SaveButton } from '../saved/SaveButton'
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

function subscribeToDesktop(update: () => void) {
  const media = matchMedia(shorelineDesktopQuery)
  media.addEventListener('change', update)
  return () => media.removeEventListener('change', update)
}
const useDesktopDiscover = () => useSyncExternalStore(subscribeToDesktop, () => matchMedia(shorelineDesktopQuery).matches, () => true)

// Peer rows share area groups, preserving record order. Unassigned evening records have their own heading.
function placeGroups(entries: DiscoverEntry[]) {
  const groups: { areaId: AreaId | null; entries: DiscoverEntry[] }[] = []
  for (const entry of entries) {
    const areaId = entry.areaId
    if (groups.at(-1)?.areaId === areaId) groups.at(-1)!.entries.push(entry)
    else groups.push({ areaId, entries: [entry] })
  }
  return groups
}

type Layout = DiscoverView | 'search'
// Image frames per view (docs/design/GRAMMAR.md §2), each within what its photographs can bear.
const photoSizes: Record<Layout, string> = {
  areas: '(min-width: 768px) 690px, 123vw',
  // One 16:9 editorial frame; the hint includes the shallow Elenite source's cover crop.
  beaches: '(min-width: 1024px) 600px, (min-width: 768px) 520px, calc(100vw - 40px)',
  places: '(min-width: 1200px) 400px, (min-width: 768px) 38vw, calc(100vw - 40px)',
  night: '(min-width: 1200px) 400px, (min-width: 768px) 38vw, calc(100vw - 40px)',
  search: '(min-width: 768px) 360px, 240px',
}
const placeFrameRatio = 3 / 2
function placePhotoSizes(media: { width: number; height: number }) {
  const coverFactor = Math.max(1, media.width / media.height / placeFrameRatio)
  return '(min-width: 1200px) ' + Math.ceil(400 * coverFactor) + 'px, (min-width: 768px) ' +
    (38 * coverFactor).toFixed(2) + 'vw, calc(' + (100 * coverFactor).toFixed(2) + 'vw - ' + (40 * coverFactor).toFixed(1) + 'px)'
}

// The Beaches prelude plays on a fresh entry: the first Discover render of a document load that is not a
// Back/Forward restoration, an in-app push into Discover, or a view-control choice. Never on POP or filters.
let firstDiscoverRender = true
const documentLoadType = () => (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type

export function DiscoverPage() {
  const resultsScope = useRef<HTMLDivElement | null>(null)
  const resultAnimations = useRef(new Map<HTMLElement, Animation>())
  const reducedMotion = useMotionPreference()
  const desktop = useDesktopDiscover()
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
  const [searchState, setSearchState] = useState({ external: query, draft: query })
  // URL navigation can change q while the search input remains mounted. Adjust only when that
  // external value changes; typing itself never changes history until the form is submitted.
  if (searchState.external !== query) setSearchState({ external: query, draft: query })
  const searchDraft = searchState.external === query ? searchState.draft : query
  const layout: Layout = query ? 'search' : view
  const filtered = query ? searchGuideEntries(query) : discoverEntries.filter(entry => entry.view === view && (area === 'all' || entry.areaId === area))
  const results = layout === 'beaches' ? (desktop ? northToSouth(filtered) : southToNorth(filtered)) : filtered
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
    const stop = playShorelinePrelude(rail, [...resultsScope.current.querySelectorAll<HTMLElement>('.discover-result')], !matchMedia(shorelineDesktopQuery).matches)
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

  const searchResults = query ? searchGuideEntries(query) : null
  const countForView = (choice: DiscoverView) => (searchResults ?? discoverEntries).filter(entry => entry.view === choice).length
  const countForArea = (choice: AreaId | 'all') => discoverEntries.filter(entry => entry.view === view && (choice === 'all' || entry.areaId === choice)).length
  const countLabel = (count: number) => count + ' ' + text(count === 1 ? 'discover.result' : 'discover.results')
  const showStandaloneCount = !!query || area !== 'all'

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

  function openDetails(entry: DiscoverEntry, trigger: HTMLElement, photoSource: HTMLElement = trigger) {
    triggerRef.current = trigger
    const card = trigger.closest<HTMLElement>('.discover-result') ?? trigger
    const openingAnimation = resultAnimations.current.get(card)
    openingAnimation?.pause()
    cancelResultAnimations(card)
    photoOriginRef.current = entry.areaStory ? captureAreaPhoto(photoSource) : captureCompactPhoto(photoSource)
    if (!photoOriginRef.current && openingAnimation) cancelResultAnimations()
    pushedDetail.current = entry.id
    const next = new URLSearchParams(searchParams)
    next.set('detail', entry.id)
    setSearchParams(next, { state: markDialogEntry(planOrigin().from, entry.id) })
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

  // "Details" sits above the card's stretched trigger so its pill hover only fires on the pill itself,
  // while clicking anywhere on the card (or the pill) opens the same detail dialog.
  function resultActions(entry: DiscoverEntry) {
    return <div className="discover-result__actions">
      <span className="sbb-pill-button discover-result__action" aria-hidden="true" onClick={event => {
        const card = event.currentTarget.closest<HTMLElement>('.discover-result')
        const trigger = card?.querySelector<HTMLElement>('.discover-result__trigger') ?? event.currentTarget
        openDetails(entry, trigger, card ?? event.currentTarget)
      }}>{text('discover.details')} <ArrowRight size={16} /></span>
      <SaveButton entry={entry} variant="row" />
    </div>
  }

  // A real heading contains the sole detail trigger; its card supplies the photograph for photo travel.
  function renderResult(entry: DiscoverEntry, headingLevel: 2 | 3, showLabel: boolean) {
    const title = entryTitle(entry, language)
    const media = presentationMedia(entry)
    const Heading = headingLevel === 2 ? 'h2' : 'h3'
    const summaryId = 'guide-summary-' + entry.id
    const frame = media ? { '--ratio': `${media.width} / ${media.height}` } as CSSProperties : undefined
    return <article className={'discover-result' + (media ? '' : ' discover-result--text-only')} style={frame}
      data-area={entry.view === 'areas' ? entry.areaId : undefined} data-place={entry.view === 'places' ? entry.id : undefined}>
      {media && <span className="discover-result__media"><MediaSlot media={media} slotId={slotIdForEntry(entry)}
        sizes={layout === 'places' || layout === 'night' ? placePhotoSizes(media) : photoSizes[layout]} /></span>}
      <div className="discover-result__body">
        {showLabel && <span className="discover-result__label">{entry.areaId ? text(`area.${entry.areaId}`) : text('discover.night')}</span>}
        <Heading className="discover-result__title"><button type="button" id={'guide-trigger-' + entry.id} className="discover-result__trigger"
          aria-label={text('discover.details') + ': ' + title} aria-describedby={summaryId}
          aria-haspopup="dialog" aria-expanded={activeEntry?.id === entry.id}
          onClick={event => openDetails(entry, event.currentTarget, event.currentTarget.closest<HTMLElement>('.discover-result') ?? event.currentTarget)}>{title}</button></Heading>
        <span id={summaryId} className="discover-result__summary">{localize(entry.summary, language)}</span>
        {resultActions(entry)}
      </div>
    </article>
  }

  function renderBeachResult(entry: DiscoverEntry) {
    const title = entryTitle(entry, language)
    const media = presentationMedia(entry)
    const summaryId = 'guide-summary-' + entry.id
    const frame = media ? { '--ratio': `${media.width} / ${media.height}` } as CSSProperties : undefined
    return <article className={'discover-result discover-beach-result' + (media ? '' : ' discover-result--text-only')} style={frame} data-beach={entry.id}>
      {media && <span className="discover-result__media"><MediaSlot media={media} slotId={slotIdForEntry(entry)}
        sizes={photoSizes.beaches} /></span>}
      <div className="discover-result__body">
        <h2 className="discover-result__title">
          <button type="button" id={'guide-trigger-' + entry.id} className="discover-result__trigger"
            aria-label={text('discover.details') + ': ' + title} aria-describedby={summaryId}
            aria-haspopup="dialog" aria-expanded={activeEntry?.id === entry.id}
            onClick={event => openDetails(entry, event.currentTarget, event.currentTarget.closest<HTMLElement>('.discover-result') ?? event.currentTarget)}>
            {title}
          </button>
        </h2>
        <span className="discover-result__label">{entry.areaId ? text(`area.${entry.areaId}`) : text('discover.beaches')}</span>
        <span id={summaryId} className="discover-result__summary">{localize(entry.summary, language)}</span>
        {resultActions(entry)}
      </div>
    </article>
  }

  const list = (entries: DiscoverEntry[], headingLevel: 2 | 3, showLabel: boolean) =>
    <ul className="discover-list" role="list">{entries.map(entry => <li key={entry.id}>{renderResult(entry, headingLevel, showLabel)}</li>)}</ul>

  return (
    <div className="guide-page guide-page--discover" data-layout={layout} data-page-path="/discover" data-no-translate>
      <header className="discover-intro">
        <div className="discover-intro__media">
          <img src={discoverHero.small} srcSet={`${discoverHero.small} ${discoverHero.smallWidth}w, ${discoverHero.large} ${discoverHero.width}w`}
            sizes="(max-width: 767px) 170vw, 100vw" width={discoverHero.width} height={discoverHero.height}
            alt={text('hero.imageAlt')} loading="eager" fetchPriority="high" />
        </div>
        <div className="discover-intro__shade" aria-hidden="true" />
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
              <Search size={20} aria-hidden="true" />
              <input id="guide-search-input" name="q" type="search" value={searchDraft} onChange={event => setSearchState({ external: query, draft: event.currentTarget.value })}
                placeholder={text('discover.searchHint')} autoComplete="off" />
              <button type="submit" aria-label={text('discover.searchButton')}><ArrowRight size={22} aria-hidden="true" /></button>
            </form>
            <div className="discover-examples">
              {(['discover.exampleQuiet', 'discover.exampleOldTown', 'discover.exampleEvening'] as const).map(key => {
                const label = text(key)
                const active = query.toLocaleLowerCase() === label.toLocaleLowerCase()
                return <Link key={key} className="choice-chip choice-chip--dark" replace to={'/discover?q=' + encodeURIComponent(label)} aria-current={active ? 'true' : undefined}>{label}</Link>
              })}
            </div>
          </div>
        </div>
      </header>
      <div className="discover-switch">
        <div className="coast-container">
          <div className="discover-controls__heading"><h2>{text('discover.viewLabel')}</h2><Link to="/plan" onClick={event => {
            if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); goToPlan('/plan') }
          }}>{text('discover.toPlan')} <ArrowRight size={18} aria-hidden="true" /></Link></div>
          <nav className="discover-views" aria-label={text('discover.viewLabel')} onKeyDown={onViewKey}>
            {discoverViews.map(choice => <Link key={choice} className="discover-view" data-view={choice} to={discoverViewUrl(choice, query)} state={{ discoverViewEntry: true }}
              aria-current={!query && view === choice ? 'page' : undefined}>
              <span className="discover-view__name">{text(choice === 'night' ? 'discover.eveningView' : `discover.${choice}`)}</span>
              <small className="discover-view__count">{countLabel(countForView(choice))}</small>
            </Link>)}
          </nav>
          {view !== 'areas' && <nav className="discover-areas" aria-label={text('discover.areaLabel')}>
            {(['all', ...areaIds] as const).map(choice => <Link key={choice} replace to={discoverUrl(view, choice)} aria-current={!query && area === choice ? 'page' : undefined}>
              <span>{choice === 'all' ? text('discover.allAreas') : text(`area.${choice}`)}</span>
              <small aria-hidden="true">{countForArea(choice)}</small>
            </Link>)}
          </nav>}
          {query && <div className="discover-search-state"><p>{text('discover.searchResults')} <strong>{query}</strong></p><button type="button" onClick={() => setQuery('')}>{text('discover.clearSearch')}</button></div>}
          <p className={'discover-count' + (showStandaloneCount ? '' : ' discover-sr-only')} role="status">{countLabel(results.length)}</p>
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
              <ul className="discover-list discover-beach-list" role="list">{results.map(entry =>
                <li key={entry.id}>{renderBeachResult(entry)}</li>)}</ul>
            </div>}
            {(layout === 'places' || layout === 'night') && placeGroups(results).map(group => {
              const unlabelled = layout === 'night' && !group.areaId
              const headingId = 'place-group-' + (group.areaId ?? 'evening')
              return <section key={group.areaId ?? 'evening'} className="discover-place-group"
                data-unlabelled={unlabelled || undefined} aria-labelledby={unlabelled ? undefined : headingId}>
                {!unlabelled && <h2 id={headingId}>{group.areaId ? text(`area.${group.areaId}`) : text('discover.eveningView')}</h2>}
                {list(group.entries, unlabelled ? 2 : 3, false)}
              </section>
            })}
            {layout === 'search' && list(results, 2, true)}
          </div>}
        </div>
      </div>
      <DiscoverDetailDialog entry={activeEntry} view={view} onClose={closeDetails} onPlanNavigate={goToPlan} trigger={triggerRef} photoOriginRef={photoOriginRef} />
    </div>
  )
}
