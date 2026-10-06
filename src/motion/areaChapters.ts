import { clamp01, onScrollFrame } from './scrollFrame'

// The Discover area chapters after the first: each writes its arrival (0 when its top meets the
// viewport foot, 1 by the time it reaches 40% from the top) as --arrive. CSS turns that one value
// into the handover; nothing is pinned and React is not involved. Detaching removes the property,
// so the CSS default (a settled chapter) applies, as it does with reduced motion.
export function trackAreaChapters(scope: HTMLElement) {
  const chapters = [...scope.querySelectorAll<HTMLElement>('.discover-rest > .discover-result')]
  if (!chapters.length) return () => {}
  const written: string[] = []
  const stop = onScrollFrame(() => {
    const height = innerHeight
    const values = chapters.map(chapter => clamp01((height - chapter.getBoundingClientRect().top) / (height * .6)).toFixed(3))
    values.forEach((value, index) => {
      if (written[index] === value) return
      written[index] = value
      chapters[index].style.setProperty('--arrive', value)
    })
  })
  return () => {
    stop()
    chapters.forEach(chapter => chapter.style.removeProperty('--arrive'))
  }
}
