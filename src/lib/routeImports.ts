import { prefetchRoute } from './routeRecovery'

export const routeImports = {
  home: () => import('../pages/HomePage').then(module => ({ default: module.HomePage })),
  discover: () => import('../pages/DiscoverPage').then(module => ({ default: module.DiscoverPage })),
  plan: () => import('../pages/PlanPage').then(module => ({ default: module.PlanPage })),
  guess: () => import('../pages/GuessPage').then(module => ({ default: module.GuessPage })),
}

export function scheduleRoutePrefetch() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  if (connection?.saveData || /(^|-)2g|3g/.test(connection?.effectiveType ?? '') || document.hidden) return () => {}
  let stopped = false
  let idle: number | undefined
  let secondFrame = 0
  const firstFrame = requestAnimationFrame(() => {
    secondFrame = requestAnimationFrame(() => {
      const start = () => {
        if (stopped || document.hidden) return
        Object.values(routeImports).forEach(load => prefetchRoute(load))
      }
      if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(start, { timeout: 5000 })
      else idle = window.setTimeout(start, 1500)
    })
  })
  return () => {
    stopped = true
    cancelAnimationFrame(firstFrame)
    cancelAnimationFrame(secondFrame)
    if (idle !== undefined) {
      if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idle)
      else clearTimeout(idle)
    }
  }
}
