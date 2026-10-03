// One rAF-throttled reader for native scroll and resize. Callers write styles
// directly and touch React state only when a discrete value changes.
export function onScrollFrame(read: () => void) {
  let frame = 0
  const schedule = () => {
    if (frame) return
    frame = requestAnimationFrame(() => { frame = 0; read() })
  }
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  read()
  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
  }
}

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

// Progress of a sticky stage through its taller track: 0 when the stage
// reaches its sticky top, 1 when the track's scroll distance is used up.
export function stickyProgress(track: HTMLElement, stage: HTMLElement) {
  const top = Number.parseFloat(getComputedStyle(stage).top) || 0
  const distance = track.offsetHeight - stage.offsetHeight
  if (distance <= 0) return 0
  return clamp01((top - track.getBoundingClientRect().top) / distance)
}

// Document scroll position at which the stage shows the given progress.
export function stickyScrollTarget(track: HTMLElement, stage: HTMLElement, progress: number) {
  const top = Number.parseFloat(getComputedStyle(stage).top) || 0
  const distance = track.offsetHeight - stage.offsetHeight
  return track.getBoundingClientRect().top + window.scrollY - top + clamp01(progress) * Math.max(0, distance)
}
