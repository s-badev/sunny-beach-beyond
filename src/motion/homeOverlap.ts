import { clamp01, onScrollFrame } from './scrollFrame'

// The hero and picker are the only sticky pair. The scene below owns its own
// scroll and light state; this controller never reads or writes those panels.
export function startHomeOverlap(opening: HTMLElement) {
  const stage = opening.querySelector<HTMLElement>('.coast-home__hero-stage')
  const sheet = opening.querySelector<HTMLElement>('.rhythm-picker')
  if (!stage || !sheet) throw new Error('Homepage opening markup is incomplete')

  const desktop = window.matchMedia('(min-width: 1024px) and (min-height: 800px)')
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let stopScroll: (() => void) | undefined

  const reset = () => {
    stage.style.removeProperty('--home-overlap-scale')
    stage.style.removeProperty('--home-overlap-dim')
  }
  const read = () => {
    const hero = stage.getBoundingClientRect()
    const picker = sheet.getBoundingClientRect()
    const covered = clamp01((hero.bottom - picker.top) / (hero.height * .8))
    stage.style.setProperty('--home-overlap-scale', (1 - covered * .04).toFixed(4))
    stage.style.setProperty('--home-overlap-dim', (covered * .16).toFixed(4))
  }
  const stop = () => {
    stopScroll?.()
    stopScroll = undefined
  }
  const observer = new IntersectionObserver(entries => {
    if (entries[0]?.isIntersecting && desktop.matches && !reduced.matches) {
      if (!stopScroll) stopScroll = onScrollFrame(read)
    } else stop()
  })
  const updateMode = () => {
    if (desktop.matches && !reduced.matches) {
      observer.observe(opening)
      opening.dataset.overlap = 'active'
      read()
    } else {
      delete opening.dataset.overlap
      observer.unobserve(opening)
      stop()
      reset()
    }
  }

  updateMode()
  desktop.addEventListener('change', updateMode)
  reduced.addEventListener('change', updateMode)
  return () => {
    desktop.removeEventListener('change', updateMode)
    reduced.removeEventListener('change', updateMode)
    observer.disconnect()
    stop()
    reset()
    delete opening.dataset.overlap
  }
}
