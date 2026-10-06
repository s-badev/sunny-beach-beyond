// The Beaches prelude: the coastline draws from south to north, the dots and labels appear in sequence,
// then the visible rows rise in with a short stagger (about 1.5 s desktop, 1.1 s compact). Content never
// waits: every element is interactive throughout, and cancelling (interruption, unmount, resize, reduced
// motion) removes the effects so the final state shows. A failure leaves the final state untouched.
export function playShorelinePrelude(rail: HTMLElement, rows: HTMLElement[], compact: boolean): () => void {
  const animations: Animation[] = []
  let done = false
  const finish = () => {
    if (done) return
    done = true
    animations.forEach(animation => animation.cancel())
    window.removeEventListener('resize', finish)
  }
  const run = (element: Element, frames: Keyframe[], duration: number, delay = 0) => {
    const animation = element.animate(frames, { duration, delay, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'both' })
    animation.id = 'shoreline-prelude'
    animations.push(animation)
  }
  try {
    const line = rail.querySelector('.shoreline-rail__path')
    const dots = [...rail.querySelectorAll('.shoreline-rail__dots > li')]
    const settle = [...rail.querySelectorAll('.shoreline-rail__progress, .shoreline-rail__marker, .shoreline-rail__end, .shoreline-rail__current')]
    const time = compact ? { line: 420, dot: 150, dotStep: 60, dotRun: 200, row: 420, rowStep: 60, rowRun: 320, settle: 760 } : { line: 650, dot: 250, dotStep: 90, dotRun: 260, row: 650, rowStep: 70, rowRun: 400, settle: 1100 }
    if (line) run(line, [{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], time.line, 0)
    dots.forEach((dot, index) => run(dot, [{ opacity: 0, scale: .6 }, { opacity: 1, scale: 1 }], time.dotRun, time.dot + index * time.dotStep))
    settle.forEach(element => run(element, [{ opacity: 0 }, { opacity: 1 }], 300, time.settle))
    rows.filter(row => { const r = row.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight })
      .forEach((row, index) => run(row, [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], time.rowRun, time.row + index * time.rowStep))
    window.addEventListener('resize', finish, { passive: true })
    void Promise.all(animations.map(animation => animation.finished)).then(finish, finish)
  } catch { finish() }
  return finish
}
