import { ArrowRight, Search } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useRef, type CSSProperties } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { DiscoverDetailDialog } from '../components/ui/DiscoverDetailDialog'
import { discoverHero, mediaForEntry, subjectForEntry } from '../data/discoverMedia'
import { slotIdForEntry } from '../data/mediaSlots'
import { MediaSlot } from '../components/ui/MediaSlot'
import { useMotionPreference } from '../components/ui/useMotionPreference'
import { useCopy } from '../i18n/useCopy'
import { AccentText } from '../components/ui/AccentText'
import { useLanguage } from '../i18n/useLanguage'
import { areaIds, discoverEntries, discoverViews, entryTitle, localize, readAreaId, readDiscoverView, searchGuideEntries, type AreaId, type DiscoverEntry, type DiscoverView } from '../lib/guideContent'
import { areaMedia, rhythmMedia } from './guideMedia'
import { isSessionDialogEntry, markDialogEntry } from '../lib/navigationContext'
import { captureAreaPhoto, type AreaPhotoOrigin } from '../motion/areaDetailOpening'
import { captureCompactPhoto } from '../motion/compactDetailMotion'
import { trackAreaChapters } from '../motion/areaChapters'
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

// Consecutive places of the same area form one group, in the existing record order.
function placeGroups(entries: DiscoverEntry[]) {
  const groups: { areaId: AreaId; entries: DiscoverEntry[] }[] = []
  for (const entry of entries) {
    const areaId = entry.areaId ?? areaIds[0]
    if (groups.at(-1)?.areaId === areaId) groups.at(-1)!.entries.push(entry)
    else groups.push({ areaId, entries: [entry] })
  }
  return groups
}

const tileMedia = { areas: areaMedia.elenite, beaches: rhythmMedia.beach, places: areaMedia.nessebar, night: rhythmMedia.night }

// Each view (and search) has its own composition; the first result can lead, the rest follow.
type Layout = DiscoverView | 'search'
// Area chapters: each photograph's displayed width per breakpoint, never past what it can bear
// (--cap, 1/1.8 of its pixel width). The mobile Nessebar panorama is a 16:9 crop of its height.
const areaChapterSizes: Record<AreaId, string> = {
  'sunny-beach': '(min-width: 1024px) min(667px, 52vw), (min-width: 768px) 667px, 100vw',
  nessebar: '(min-width: 1024px) min(833px, 66vw), (min-width: 768px) 833px, 131vw',
  'sveti-vlas': '(min-width: 1024px) min(722px, 56vw), (min-width: 768px) 722px, 88vw',
  elenite: '(min-width: 1024px) min(667px, 56vw), (min-width: 768px) 667px, 100vw',
}
// Responsive image sizes per layout and position, matching the CSS composition.
function photoSizes(layout: Layout, lead: boolean, areaId?: AreaId) {
  if (layout === 'areas') return areaId ? areaChapterSizes[areaId] : '100vw'
  if (layout === 'beaches') return lead ? '(min-width: 1024px) min(929px, 62vw), 100vw' : '(min-width: 1024px) 520px, (min-width: 768px) 46vw, 74vw'
  if (layout === 'night') return lead ? '(min-width: 1024px) min(780px, 58vw), 100vw' : '(min-width: 1024px) 400px, (min-width: 768px) 46vw, 78vw'
  // Places: the first place of each area leads at 4:3; the rest are small 3:2 crops. Panoramas need a
  // taller variant than their width implies, so the hints are generous.
  if (layout === 'places') return lead ? '(min-width: 1024px) 640px, 100vw' : '(min-width: 768px) 360px, 240px'
  return '(min-width: 768px) 360px, 200px'
}

export function DiscoverPage() {
  const resultsScope = useRef<HTMLDivElement | null>(null)
  const resultAnimations = useRef(new Map<HTMLElement, Animation>())
  const reducedMotion = useMotionPreference()
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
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
  const results = query ? searchGuideEntries(query) : discoverEntries.filter(entry => entry.view === view && (area === 'all' || entry.areaId === area))
  const activeEntry = results.find(entry => entry.id === searchParams.get('detail')) ?? null
  const resultsKey = `${view}|${area}|${query}|${results.map(entry => entry.id).join(',')}`
  const previousResultsKey = useRef(resultsKey)

  const cancelResultAnimations = useCallback((except?: HTMLElement) => {
    for (const [card, animation] of resultAnimations.current) {
      if (card === except) continue
      animation.cancel()
      resultAnimations.current.delete(card)
    }
  }, [])

  useLayoutEffect(() => {
    const changed = previousResultsKey.current !== resultsKey
    previousResultsKey.current = resultsKey
    cancelResultAnimations()
    // Area chapters have their own entrance and scroll handover (CSS and trackAreaChapters).
    if (!changed || reducedMotion || !resultsScope.current || resultsScope.current.dataset.view === 'areas') return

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

  // The chapter handover follows normal scrolling; reduced motion leaves every chapter settled.
  const areaChapters = !query && view === 'areas' && results.length > 1
  useLayoutEffect(() => {
    if (!areaChapters || reducedMotion || !resultsScope.current) return
    return trackAreaChapters(resultsScope.current)
  }, [areaChapters, reducedMotion, resultsKey])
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

  const layout: Layout = query ? 'search' : view
  // One result: the same button, media slot and text as before; only its frame varies by layout.
  function renderResult(entry: (typeof results)[number], lead: boolean) {
    const title = entryTitle(entry, language)
    const media = mediaForEntry(entry)
    // The photograph's natural proportions and the largest size it can bear: 1/1.8 of its pixel width,
    // so it stays close to sharp on a 2x screen (see baseline: per-photograph decisions).
    const frame = media ? { '--ratio': `${media.width} / ${media.height}`, '--cap': `${Math.round(media.width / 1.8)}px` } as CSSProperties : undefined
    // Area chapters carry their place's light (shared with the opened detail) and chapter number.
    const chapter = layout === 'areas' && entry.areaId ? entry.areaId : undefined
    return <button key={entry.id} type="button" id={'guide-trigger-' + entry.id} className="discover-result" data-lead={lead || undefined} data-area-light={chapter} style={frame}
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
        animateLoad={!entry.areaStory} sizes={photoSizes(layout, lead, chapter)} /></span>
      <span className="discover-result__body">
        {chapter && <span className="discover-result__index" aria-hidden="true">{String(areaIds.indexOf(chapter) + 1).padStart(2, '0')}</span>}
        {(area === 'all' || query) && layout !== 'areas' && <span className="discover-result__label">{entry.areaId ? text(`area.${entry.areaId}`) : text('discover.night')}</span>}
        <span className="discover-result__title" role="heading" aria-level={2}>{title}</span>
        <span className="discover-result__summary">{localize(entry.summary, language)}</span>
        <span className="discover-result__action">{text('discover.details')} <ArrowRight size={18} aria-hidden="true" /></span>
      </span>
    </button>
  }

  return (
    <div className="guide-page guide-page--discover" data-layout={layout} data-page-path="/discover" data-no-translate>
      <header className="discover-intro">
        <figure className="discover-intro__photo">
          <img src={discoverHero.small} srcSet={discoverHero.small + ' 960w, ' + discoverHero.large + ' 1672w'} sizes="(min-width: 1024px) 520px, 100vw"
            width={discoverHero.width} height={discoverHero.height} alt={text('hero.imageAlt')} loading="eager" fetchPriority="high" />
        </figure>
        <div className="coast-container discover-intro__grid">
          <div className="discover-intro__text">
            <p className="discover-intro__eyebrow">{text('discover.eyebrow')}</p>
            <h1 key={text('discover.title')} className="motion-rise" style={{ animationDelay: '70ms' }}><AccentText value={text('discover.title')} word={text('discover.accentWord')} tone="dark" /></h1>
            <p className="discover-intro__lead">{text('discover.intro')}</p>
            <form className="discover-search" role="search" onSubmit={event => {
              event.preventDefault()
              setQuery(String(new FormData(event.currentTarget).get('q') ?? '').trim())
            }}>
              <label className="discover-sr-only" htmlFor="guide-search-input">{text('discover.searchLabel')}</label>
              <Search size={20} aria-hidden="true" />
              <input id="guide-search-input" key={query} name="q" type="search" defaultValue={query} placeholder={text('discover.searchHint')} autoComplete="off" />
              <button type="submit">{text('discover.searchButton')} <ArrowRight size={18} aria-hidden="true" /></button>
            </form>
            <div className="discover-examples">
              {(['discover.exampleQuiet', 'discover.exampleOldTown', 'discover.exampleEvening'] as const).map(key => <Link key={key} replace to={'/discover?q=' + encodeURIComponent(text(key))}>{text(key)}</Link>)}
            </div>
          </div>
        </div>
      </header>
      <div className="discover-switch" data-layout={layout}>
        <div className="coast-container">
          <div className="discover-controls__heading"><h2>{text('discover.viewLabel')}</h2><Link to="/plan" onClick={event => {
            if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); goToPlan('/plan') }
          }}>{text('discover.toPlan')} <ArrowRight size={17} aria-hidden="true" /></Link></div>
          <nav className="discover-views" aria-label={text('discover.viewLabel')}>
            {discoverViews.map(choice => {
              const count = countForView(choice)
              const media = tileMedia[choice]
              return <Link key={choice} className="discover-view" data-view={choice} to={discoverViewUrl(choice, query)} aria-current={view === choice ? 'page' : undefined}>
                <img src={media.small} width={media.width} height={media.height} loading="lazy" alt="" />
                <span>{text(`discover.${choice}`)}<small>{countLabel(count)}</small></span>
              </Link>
            })}
          </nav>
        </div>
      </div>
      <div className="discover-field" data-layout={layout}>
        <div className="coast-container discover-body">
          {view !== 'areas' && <nav className="discover-areas" aria-label={text('discover.areaLabel')}>
            {(['all', ...areaIds] as const).map(choice => <Link key={choice} replace to={discoverUrl(view, choice)} aria-current={!query && area === choice ? 'page' : undefined}>
              {choice === 'all' ? text('discover.allAreas') : text(`area.${choice}`)}
            </Link>)}
          </nav>}
          {query && <div className="discover-search-state"><p>{text('discover.searchResults')} <strong>{query}</strong></p><button type="button" onClick={() => setQuery('')}>{text('discover.clearSearch')}</button></div>}
          {(view !== 'areas' || query) && <p className="discover-count" role="status">{countLabel(results.length)}</p>}
          {results.length === 0 ? <section className="discover-empty" aria-labelledby="discover-empty">
            <h2 id="discover-empty">{text(query ? 'discover.searchEmptyTitle' : 'discover.emptyTitle')}</h2>
            <p>{text(query ? 'discover.searchEmptyBody' : 'discover.emptyBody')}</p>
            <div>
              {query ? <button type="button" onClick={() => setQuery('')}>{text('discover.clearSearch')}</button> : <>
                {area !== 'all' && <Link replace to={discoverUrl(view, 'all')}>{text('discover.clearArea')} · {countLabel(countForArea('all'))}</Link>}
                {discoverViews.filter(choice => choice !== view && countForView(choice) > 0).map(choice => <Link key={choice} to={discoverViewUrl(choice, '')}>{text(`discover.${choice}`)} · {countLabel(countForView(choice))}</Link>)}
              </>}
            </div>
          </section> : layout === 'places' ? <div ref={resultsScope} className="discover-results" data-count={results.length} data-view={layout}>
            {/* Places read as an editorial list under their area: the first place of each area leads. The
                visible heading is decorative; each result keeps its own (visually hidden) area label. */}
            {placeGroups(results).map(group => <div key={group.areaId} className="discover-place-group">
              <p className="discover-place-group__area" aria-hidden="true"><span>{String(areaIds.indexOf(group.areaId) + 1).padStart(2, '0')}</span>{text(`area.${group.areaId}`)}</p>
              <div className="discover-place-group__items">{group.entries.map((entry, index) => renderResult(entry, index === 0))}</div>
            </div>)}
          </div> : <div ref={resultsScope} className="discover-results" data-count={results.length} data-view={layout}>
            {renderResult(results[0], true)}
            {results.length > 1 && <div className="discover-rest" data-count={results.length - 1}>{results.slice(1).map(entry => renderResult(entry, false))}</div>}
          </div>}
        </div>
      </div>
      <DiscoverDetailDialog entry={activeEntry} view={view} onClose={closeDetails} onPlanNavigate={goToPlan} trigger={triggerRef} photoOriginRef={photoOriginRef} />
    </div>
  )
}
