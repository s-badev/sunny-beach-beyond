import { clamp01, onScrollFrame, stickyProgress, stickyScrollTarget } from './scrollFrame'
import { prefersReducedMotion, type SceneMode } from './sceneMode'

type CoastRouteOptions = {
  mode: SceneMode
  root: HTMLElement
  track: HTMLElement | null
  stage: HTMLElement | null
  map: HTMLElement
  steps: number
  onActive: (index: number) => void
}

export type CoastRouteController = { select: (index: number) => void; destroy: () => void }

// One progress for the pinned scene: k runs 0 → 3.6 over the sticky track.
// Area i is held for k ∈ [i, i + .6]; the hand-over to i + 1 takes k ∈ [i + .6, i + 1].
// CSS derives route, photograph, name, group, map point, compass and light from --k.
export const K_MAX = 3.6
const HANDOVER = .4
// Selecting an area scrolls to the middle of its hold.
const HOLD_MIDDLE = .3

// Local hand-over progress into area i (0 before, 1 once it has arrived).
const arrival = (k: number, i: number) => clamp01((k - (i - HANDOVER)) / HANDOVER)
// The active area (for React: inert groups, aria-current) changes at each hand-over midpoint.
const activeAt = (k: number, steps: number) => { let index = 0; for (let i = 1; i < steps; i++) if (arrival(k, i) >= .5) index = i; return index }

export function startCoastRoute({ mode, root, track, stage, map, steps, onActive }: CoastRouteOptions): CoastRouteController {
  const segments = [...map.querySelectorAll<SVGPathElement>('[data-route-segment]')]
  if (segments.length !== steps - 1) throw new Error('Coast route markup is incomplete')
  const chapters = [...root.querySelectorAll<HTMLElement>('[data-chapter]')]
  if (mode !== 'pinned' && chapters.length !== steps) throw new Error('Coast route chapters are incomplete')
  if (mode === 'pinned' && (!track || !stage)) throw new Error('Coast route stage is missing')

  const cleanups: (() => void)[] = []
  let active = -1
  // While a map selection scrolls, the selected area stays displayed so intermediate areas
  // do not flash past; any user scroll input releases it. The latest selection wins.
  let lock: { index: number; y: number } | null = null
  let idle = 0
  const setActive = (index: number) => { if (index !== active) { active = index; onActive(index) } }
  const release = () => { lock = null; clearTimeout(idle) }
  const holdLock = () => { clearTimeout(idle); idle = window.setTimeout(() => { release(); read() }, 250) }
  const setSegment = (segment: SVGPathElement, visible: number) => { segment.style.strokeDashoffset = String(1 - clamp01(visible)) }
  const headerBottom = () => document.querySelector('.coast-nav')?.getBoundingClientRect().bottom ?? 0

  let read = () => {}
  if (mode === 'pinned' && track && stage) {
    read = () => {
      const k = stickyProgress(track, stage) * K_MAX
      stage.style.setProperty('--k', k.toFixed(4))
      segments.forEach((segment, index) => setSegment(segment, arrival(k, index + 1)))
      if (lock) {
        if (Math.abs(window.scrollY - lock.y) < 2) release()
        else return setActive(lock.index)
      }
      setActive(activeAt(k, steps))
    }
  } else if (mode === 'flow') {
    // The whole connection draws once when the overview map is seen; each chapter enters once.
    const reveal = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      reveal.disconnect()
      root.dataset.routeDrawn = 'true'
      segments.forEach(segment => setSegment(segment, 1))
    }, { threshold: .35 })
    reveal.observe(map)
    const enter = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) { (entry.target as HTMLElement).dataset.entered = 'true'; enter.unobserve(entry.target) }
    }, { rootMargin: '0px 0px -15% 0px' })
    chapters.forEach(chapter => enter.observe(chapter))
    cleanups.push(() => { reveal.disconnect(); enter.disconnect() })
    read = () => {
      const reference = headerBottom() + (window.innerHeight - headerBottom()) * .35
      let current = 0
      chapters.forEach((chapter, index) => { if (chapter.getBoundingClientRect().top <= reference) current = index })
      if (lock) {
        if (Math.abs(window.scrollY - lock.y) < 2) release()
        else current = lock.index
      }
      setActive(current)
    }
  } else {
    // Static: the complete, motionless scene.
    segments.forEach(segment => setSegment(segment, 1))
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
    if (mode === 'pinned' && track && stage) {
      y = stickyScrollTarget(track, stage, (target + HOLD_MIDDLE) / K_MAX)
    } else {
      const chapter = chapters[target]
      y = chapter.getBoundingClientRect().top + window.scrollY - headerBottom() - 16
      // The overview map scrolls away: keyboard navigation continues from the chosen chapter.
      chapter.querySelector<HTMLElement>('[data-chapter-heading]')?.focus({ preventScroll: true })
      chapter.dataset.entered = 'true'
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
      stage?.style.removeProperty('--k')
      delete root.dataset.routeDrawn
    },
  }
}
