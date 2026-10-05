import { clamp01, onScrollFrame } from './scrollFrame'

// Homepage hero: the timed opening (~850 ms) and the scroll-driven compass handoff.
// Two phases, two owners. The opening animates wrapper elements with WAAPI; the
// handoff writes only two custom properties (--h on the hero, --home-mark on the
// document root) from one rAF-throttled scroll reader. CSS derives every compass,
// label, needle and header-mark value from them. No React state changes on scroll.
//
// Default markup is the complete static hero (normal header mark, static destination
// links). Live mode is enabled only after setup succeeds and motion is allowed.

const easeOut = 'cubic-bezier(.22, 1, .36, 1)'
const easeReveal = 'cubic-bezier(.76, 0, .24, 1)'
export const HERO_OPENING_MS = 850
// Share of the viewport height over which ordinary scrolling completes the handoff.
const HANDOFF_SPAN = { desktop: .35, mobile: .30 }
// The labels leave the tab order once faded (h ≥ 0.3).
const LABELS_GONE = .3
let openingPlayed = false

type HeroParts = {
  media: HTMLElement
  zoom: HTMLElement
  parallax: HTMLElement
  shade: HTMLElement
  eyebrow: HTMLElement
  lines: HTMLElement[]
  body: HTMLElement
  actions: HTMLElement
  copy: HTMLElement
  compass: HTMLElement
  group: HTMLElement
  compassEnter: HTMLElement
  destinations: HTMLElement
  labelTop: HTMLElement
  labelRight: HTMLElement
  labelBottom: HTMLElement
  labelLeft: HTMLElement
}

function parts(hero: HTMLElement): HeroParts | null {
  const q = <T extends HTMLElement>(selector: string) => hero.querySelector<T>(selector)
  const found = {
    media: q('.coast-hero__media'), zoom: q('.coast-hero__zoom'), parallax: q('.coast-hero__parallax'), shade: q('.coast-hero__shade'),
    eyebrow: q('.coast-hero__eyebrow'), body: q('.coast-hero__body'), actions: q('.coast-hero__actions'),
    copy: q('.coast-hero__copy'), compass: q('.coast-compass'), group: q('.coast-compass__group'),
    compassEnter: q('.coast-compass__enter'), destinations: q('.coast-compass__destinations'),
    labelTop: q('.coast-compass__label[data-dir="top"]'), labelBottom: q('.coast-compass__label[data-dir="bottom"]'),
    labelRight: q('.coast-compass__label[data-dir="right"]'), labelLeft: q('.coast-compass__label[data-dir="left"]'),
    lines: [...hero.querySelectorAll<HTMLElement>('.coast-hero__line-content')],
  }
  if (found.lines.length !== 2 || Object.values(found).some(value => !value)) return null
  return found as HeroParts
}

export function startHero(hero: HTMLElement): () => void {
  const root = document.documentElement
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
  const desktop = window.matchMedia('(min-width: 1024px)')
  const found = parts(hero)
  const animations: Animation[] = []
  let stopScroll: (() => void) | null = null
  let observer: ResizeObserver | null = null
  let readyTimer = 0

  const cancelOpening = () => { animations.forEach(animation => animation.cancel()); animations.length = 0 }
  const setStatic = () => {
    cancelOpening()
    stopScroll?.(); stopScroll = null
    clearTimeout(readyTimer)
    observer?.disconnect(); observer = null
    hero.dataset.compass = 'static'
    hero.dataset.ready = 'true'
    hero.style.removeProperty('--h')
    root.style.removeProperty('--home-mark')
    if (found) {
      found.destinations.inert = false
      found.parallax.style.transform = ''
      found.compass.style.removeProperty('--S0')
      found.compass.style.removeProperty('--cy')
      found.compass.style.removeProperty('--cx')
    }
    delete hero.dataset.compassFit
  }
  if (!found) { setStatic(); return () => {} }
  const { media, zoom, parallax, shade, eyebrow, lines, body, actions, copy, compass, group, compassEnter, destinations, labelTop, labelRight, labelBottom, labelLeft } = found

  // Layout, measured on start, resize and copy reflow (fonts, language), never per scroll frame.
  // Below 1024 px the compass sits above the copy: it is moved (and if needed reduced) so its
  // labels keep 12 px from the copy and 8 px from the hero's edges. If even the reduced compass
  // cannot fit (very narrow or short screens), the static destination row is shown instead and
  // the header mark stays visible. The handoff distance is short enough that the dial has faded
  // before ordinary scrolling carries it under the header.
  let distance = 1
  const measure = () => {
    for (const property of ['--S0', '--cy', '--cx']) compass.style.removeProperty(property)
    delete hero.dataset.compassFit
    if (!desktop.matches) {
      const copyTop = copy.getBoundingClientRect().top - hero.getBoundingClientRect().top
      const width = hero.clientWidth
      const extent = () => ({
        above: labelTop.offsetHeight - labelTop.offsetTop, below: labelBottom.offsetTop + labelBottom.offsetHeight,
        left: labelLeft.offsetWidth - labelLeft.offsetLeft, right: labelRight.offsetLeft + labelRight.offsetWidth,
      })
      let e = extent()
      // The dial size enters the vertical extent once and the horizontal one at 0.78 (2 × .39).
      const shrink = Math.max(0, e.above + e.below - (copyTop - 20), (e.left + e.right - (width - 16)) / .78)
      if (shrink > 0) { compass.style.setProperty('--S0', Math.max(96, compassEnter.offsetWidth - shrink) + 'px'); e = extent() }
      if (e.above + e.below > copyTop - 20 || e.left + e.right > width - 16) hero.dataset.compassFit = 'none'
      else {
        compass.style.setProperty('--cy', Math.round(Math.min(Math.max(group.offsetTop, e.above + 8), copyTop - 12 - e.below)) + 'px')
        compass.style.setProperty('--cx', Math.round(Math.min(Math.max(group.offsetLeft, e.left + 8), width - 8 - e.right)) + 'px')
      }
    }
    const header = document.querySelector('.coast-nav')?.getBoundingClientRect().height ?? 0
    const enterTop = hero.getBoundingClientRect().top + window.scrollY - header + group.offsetTop + compassEnter.offsetTop
    // The dial rises up to 24 px; it is fully faded at h = 0.72.
    const clearance = Math.max(80, (enterTop - 28) / .72)
    distance = Math.min(window.innerHeight * (desktop.matches ? HANDOFF_SPAN.desktop : HANDOFF_SPAN.mobile), clearance)
  }
  // One reader for the handoff and the desktop parallax.
  const read = () => {
    const h = distance > 0 ? clamp01(window.scrollY / distance) : 1
    hero.style.setProperty('--h', h.toFixed(4))
    // The header mark is fully established (h = 0.60) before the compass is gone (h = 0.72).
    // Without a fitted compass the header mark is simply shown.
    root.style.setProperty('--home-mark', hero.dataset.compassFit === 'none' ? '1' : clamp01((h - .45) / .15).toFixed(4))
    // Faded labels leave the tab order; a focused label keeps focus until it is blurred.
    const gone = h >= LABELS_GONE
    if (destinations.inert !== gone && !(gone && destinations.contains(document.activeElement))) destinations.inert = gone
    if (desktop.matches) {
      const rect = hero.getBoundingClientRect()
      parallax.style.transform = rect.bottom > 0 ? `translate3d(0, ${Math.round(clamp01(-rect.top / rect.height) * rect.height * .05)}px, 0)` : parallax.style.transform
    } else parallax.style.transform = ''
  }
  const onFocusOut = () => { if (stopScroll) read() }
  destinations.addEventListener('focusout', onFocusOut)

  const play = (element: HTMLElement, keyframes: Keyframe[], duration: number, delay = 0, easing = easeOut) => {
    const animation = element.animate(keyframes, { duration, delay, easing, fill: 'both' })
    animations.push(animation)
    return animation
  }
  const playOpening = () => {
    const mobile = !desktop.matches && window.matchMedia('(max-width: 639px)').matches
    // The photograph is visible from the first frame as a wide horizon band.
    play(media, [{ clipPath: mobile ? 'inset(3% 0 71% 0)' : 'inset(23% 0 51% 0)' }, { clipPath: 'inset(0 0 0 0)' }], 700, 0, easeReveal)
    play(zoom, [{ transform: 'scale(1.06)' }, { transform: 'scale(1)' }], HERO_OPENING_MS)
    // The shade leads the copy so no text is ever over unshaded photograph.
    play(shade, [{ opacity: .35 }, { opacity: 1 }], 300, 0, 'linear')
    lines.forEach((line, index) => play(line, [{ transform: 'translateY(120%)' }, { transform: 'translateY(0)' }], 700, index * 85))
    play(eyebrow, [{ opacity: 0 }, { opacity: 1 }], 420, 85)
    play(body, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' }], 420, 340)
    play(actions, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' }], 425, 425)
    // The compass is visible from the first frame (never a frame with neither mark).
    play(compassEnter, [{ opacity: .5, transform: 'scale(.94)' }, { opacity: 1, transform: 'scale(1)' }], 810)
    play(destinations, [{ opacity: 0 }, { opacity: 1 }], 380, 470)
    Promise.all(animations.map(animation => animation.finished)).then(() => {
      // Hand the settled values back to CSS; the cancelled animations leave the final state.
      cancelOpening()
      hero.dataset.ready = 'true'
    }, () => {})
    openingPlayed = true
  }

  const setLive = () => {
    try {
      hero.dataset.compass = 'live'
      if (!openingPlayed && window.scrollY < 24 && typeof media.animate === 'function') {
        hero.dataset.ready = 'false'
        playOpening()
        // Safety net: interaction is never blocked if a finished promise does not resolve.
        readyTimer = window.setTimeout(() => { hero.dataset.ready = 'true' }, HERO_OPENING_MS + 400)
      } else hero.dataset.ready = 'true'
      measure()
      if (typeof ResizeObserver === 'function') {
        observer = new ResizeObserver(() => { if (stopScroll) { measure(); read() } })
        observer.observe(copy)
        observer.observe(hero)
      }
      stopScroll = onScrollFrame(read)
    } catch (error) {
      console.error('Hero motion unavailable; showing the static hero.', error)
      setStatic()
    }
  }
  const updateMode = () => {
    if (reduce.matches) setStatic()
    else if (!stopScroll) setLive()
  }

  updateMode()
  reduce.addEventListener('change', updateMode)
  const onDesktopChange = () => { if (stopScroll) { measure(); read() } }
  desktop.addEventListener('change', onDesktopChange)

  return () => {
    reduce.removeEventListener('change', updateMode)
    desktop.removeEventListener('change', onDesktopChange)
    destinations.removeEventListener('focusout', onFocusOut)
    setStatic()
    delete hero.dataset.compass
    delete hero.dataset.ready
  }
}
