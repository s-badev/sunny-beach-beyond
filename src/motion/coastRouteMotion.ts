import { clamp01, onScrollFrame, stickyProgress, stickyScrollTarget } from './scrollFrame'
import { prefersReducedMotion, sceneQueries, type SceneMode } from './sceneMode'

type CoastRouteOptions = {
  mode: SceneMode
  root: HTMLElement
  track: HTMLElement
  stage: HTMLElement
  map: HTMLElement
  steps: number
  onActive: (index: number) => void
}

export type CoastRouteController = { select: (index: number) => void; destroy: () => void }

// Share of each pinned step that holds still before the line draws onward.
const HOLD = .08
// Pinned selection lands just inside its step so the line has arrived.
const LANDING = .04

export function startCoastRoute({ mode, root, track, stage, map, steps, onActive }: CoastRouteOptions): CoastRouteController {
  const segments = [...root.querySelectorAll<SVGPathElement>('[data-route-segment]')]
  const panels = [...root.querySelectorAll<HTMLElement>('[data-area-panel]')]
  if (panels.length !== steps || segments.length !== steps - 1) throw new Error('Coast route markup is incomplete')

  const cleanups: (() => void)[] = []
  let active = -1
  // While a map selection scrolls, the selected area stays displayed so
  // intermediate areas do not flash past; any user scroll input releases it.
  let lock: { index: number; y: number } | null = null
  let idle = 0

  const setActive = (index: number) => {
    if (index === active) return
    active = index
    onActive(index)
  }
  const release = () => { lock = null; clearTimeout(idle) }
  const holdLock = () => { clearTimeout(idle); idle = window.setTimeout(() => { release(); read() }, 250) }
  const setSegment = (segment: SVGPathElement, visible: number) => { segment.style.strokeDashoffset = String(1 - clamp01(visible)) }
  const headerBottom = () => document.querySelector('.coast-nav')?.getBoundingClientRect().bottom ?? 0
  const tabletSticky = () => window.matchMedia(sceneQueries.tabletSticky).matches

  let read = () => {}

  if (mode === 'pinned') {
    read = () => {
      const progress = stickyProgress(track, stage)
      segments.forEach((segment, index) => setSegment(segment, (progress - (index / steps + HOLD)) / (1 / steps - HOLD)))
      root.style.setProperty('--route-progress', progress.toFixed(4))
      if (lock) {
        if (Math.abs(window.scrollY - lock.y) < 2) release()
        else return setActive(lock.index)
      }
      setActive(Math.min(steps - 1, Math.floor(progress * steps)))
    }
  } else if (mode === 'flow') {
    let revealed = false
    const reveal = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      revealed = true
      reveal.disconnect()
      read()
    }, { threshold: .35 })
    reveal.observe(map)
    cleanups.push(() => reveal.disconnect())
    read = () => {
      const sticky = tabletSticky()
      root.dataset.routeReveal = sticky ? 'follow' : 'once'
      const line = sticky ? map.getBoundingClientRect().bottom : headerBottom()
      const reference = line + (window.innerHeight - line) * .35
      let current = 0
      panels.forEach((panel, index) => { if (panel.getBoundingClientRect().top <= reference) current = index })
      if (lock) {
        if (Math.abs(window.scrollY - lock.y) < 2) release()
        else current = lock.index
      }
      // A sticky map follows the visible panel; otherwise the whole connection
      // draws once when the overview map enters the viewport.
      segments.forEach((segment, index) => setSegment(segment, sticky ? Number(index < current) : Number(revealed)))
      setActive(current)
    }
  }

  if (mode !== 'static') {
    cleanups.push(onScrollFrame(() => { if (lock) holdLock(); read() }))
    const userScroll = (event: Event) => {
      if (event instanceof KeyboardEvent && (event.target as Element | null)?.closest?.('[data-bay-map]')) return
      if (lock) { release(); read() }
    }
    for (const type of ['wheel', 'touchstart', 'keydown'] as const) window.addEventListener(type, userScroll, { passive: true })
    cleanups.push(() => { for (const type of ['wheel', 'touchstart', 'keydown'] as const) window.removeEventListener(type, userScroll) })
  }

  const select = (index: number) => {
    const target = Math.max(0, Math.min(steps - 1, index))
    const behavior: ScrollBehavior = prefersReducedMotion() ? 'instant' : 'smooth'
    let y: number
    if (mode === 'pinned') {
      y = stickyScrollTarget(track, stage, target / steps + LANDING)
    } else {
      const sticky = mode === 'flow' && tabletSticky()
      const clearance = sticky ? map.getBoundingClientRect().bottom : headerBottom()
      y = panels[target].getBoundingClientRect().top + window.scrollY - clearance - 16
      // When the map scrolls away, continue keyboard navigation from the panel.
      if (!sticky) panels[target].querySelector<HTMLElement>('[data-panel-heading]')?.focus({ preventScroll: true })
    }
    y = Math.max(0, Math.min(y, document.documentElement.scrollHeight - window.innerHeight))
    if (mode !== 'static') { lock = { index: target, y }; holdLock() }
    setActive(target)
    window.scrollTo({ top: y, behavior })
  }

  return {
    select,
    destroy: () => {
      release()
      cleanups.forEach(cleanup => cleanup())
      segments.forEach(segment => segment.style.removeProperty('stroke-dashoffset'))
      root.style.removeProperty('--route-progress')
      delete root.dataset.routeReveal
    },
  }
}
