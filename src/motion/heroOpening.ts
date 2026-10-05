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
  compassEnter: HTMLElement
  destinations: HTMLElement
}

function parts(hero: HTMLElement): HeroParts | null {
  const q = <T extends HTMLElement>(selector: string) => hero.querySelector<T>(selector)
  const found = {
    media: q('.coast-hero__media'), zoom: q('.coast-hero__zoom'), parallax: q('.coast-hero__parallax'), shade: q('.coast-hero__shade'),
    eyebrow: q('.coast-hero__eyebrow'), body: q('.coast-hero__body'), actions: q('.coast-hero__actions'),
    compassEnter: q('.coast-compass__enter'), destinations: q('.coast-compass__destinations'),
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
  let readyTimer = 0

  const cancelOpening = () => { animations.forEach(animation => animation.cancel()); animations.length = 0 }
  const setStatic = () => {
    cancelOpening()
    stopScroll?.(); stopScroll = null
    clearTimeout(readyTimer)
    hero.dataset.compass = 'static'
    hero.dataset.ready = 'true'
    hero.style.removeProperty('--h')
    root.style.removeProperty('--home-mark')
    if (found) { found.destinations.inert = false; found.parallax.style.transform = '' }
  }
  if (!found) { setStatic(); return () => {} }
  const { media, zoom, parallax, shade, eyebrow, lines, body, actions, compassEnter, destinations } = found

  // One reader for the handoff and the desktop parallax.
  const read = () => {
    const span = window.innerHeight * (desktop.matches ? HANDOFF_SPAN.desktop : HANDOFF_SPAN.mobile)
    const h = span > 0 ? clamp01(window.scrollY / span) : 1
    hero.style.setProperty('--h', h.toFixed(4))
    // The header mark is fully established (h = 0.60) before the compass is gone (h = 0.72).
    root.style.setProperty('--home-mark', clamp01((h - .45) / .15).toFixed(4))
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
  const onDesktopChange = () => { if (stopScroll) read() }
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
