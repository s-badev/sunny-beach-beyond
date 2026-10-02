import { useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { readNavigationOrigin, readNavigationReturn, readScrollPoint, safeSitePath, type ScrollPoint } from '../../lib/navigationContext'

type SavedPosition = { path: string; scroll: ScrollPoint }
const storageKey = 'sunny.navigation-scroll.v1'

export function ScrollToTop() {
  const location = useLocation()
  const navigationType = useNavigationType()
  const positions = useRef(new Map<string, SavedPosition>())
  const previous = useRef(location)
  const first = useRef(true)

  useLayoutEffect(() => {
    try {
      const saved: unknown = JSON.parse(sessionStorage.getItem(storageKey) ?? '[]')
      if (Array.isArray(saved)) for (const pair of saved.slice(-100)) {
        if (!Array.isArray(pair) || typeof pair[0] !== 'string' || !pair[1]) continue
        const path = safeSitePath(pair[1].path)
        const scroll = readScrollPoint(pair[1].scroll)
        if (path && scroll) positions.current.set(pair[0], { path, scroll })
      }
    } catch { /* Private storage may be unavailable; in-memory restoration still works. */ }
    const original = history.scrollRestoration
    history.scrollRestoration = 'manual'
    return () => { history.scrollRestoration = original }
  }, [])

  useLayoutEffect(() => {
    const path = location.pathname + location.search + location.hash
    const prior = previous.current
    const samePage = !first.current && prior.pathname === location.pathname
    first.current = false
    previous.current = location
    const saved = positions.current.get(location.key)
    const explicitReturn = readNavigationReturn(location.state, path)
    const priorOrigin = navigationType === 'POP' && prior.pathname === '/plan' ? readNavigationOrigin(prior.state) : null
    const planReturn = priorOrigin?.from === path && priorOrigin.scroll ? { scroll: priorOrigin.scroll, focusId: priorOrigin.focusId } : null
    const restore = explicitReturn ?? planReturn ?? (navigationType === 'POP' && saved?.path === path ? { scroll: saved.scroll, focusId: undefined } : null)
    let frame = 0
    let stopped = false
    let attempts = 0
    let restoredPage: Element | null = null
    const startedAt = performance.now()
    const persist = () => {
      try { sessionStorage.setItem(storageKey, JSON.stringify([...positions.current].slice(-100))) } catch { /* Memory fallback. */ }
    }
    const save = () => {
      positions.current.set(location.key, { path, scroll: { x: scrollX, y: scrollY } })
      persist()
    }
    let saveTimer = 0
    const onScroll = () => {
      clearTimeout(saveTimer)
      saveTimer = window.setTimeout(save, 100)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pagehide', save)

    // Query replacements keep the current viewport. POP restores the position
    // for its exact history key; a contextual return also restores the card focus.
    if (restore || !samePage || location.hash !== prior.hash) {
      let hashId: string | null = null
      try { hashId = location.hash ? decodeURIComponent(location.hash.slice(1)) : null } catch { /* Invalid hash: top fallback. */ }
      const settle = () => {
        if (stopped) return
        const ready = location.pathname === '/' ? document.querySelector('.coast-home') : document.querySelector('[data-page-path="' + location.pathname + '"]')
        if (ready) {
          const changedPage = restoredPage !== ready
          if (restore && changedPage) {
            window.scrollTo({ top: restore.scroll.y, left: restore.scroll.x, behavior: 'instant' })
            if (restore.focusId) document.getElementById(restore.focusId)?.focus({ preventScroll: true })
          } else if (!restore && hashId && changedPage) {
            const target = document.getElementById(hashId)
            if (target) { target.focus({ preventScroll: true }); target.scrollIntoView({ behavior: 'instant', block: 'start' }) }
            else if (++attempts < 150) { frame = requestAnimationFrame(settle); return }
          } else if (!restore && !hashId && changedPage) {
            window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
          }
          restoredPage = ready
          if (restore?.focusId && document.activeElement === document.body) document.getElementById(restore.focusId)?.focus({ preventScroll: true })
          // Wait through RouteTransition and lazy page mounting. Intrinsic image
          // dimensions reserve height, but the entering route can initially be short.
          const targetY = restore ? Math.min(restore.scroll.y, Math.max(0, document.documentElement.scrollHeight - innerHeight)) : null
          if (restore && targetY !== null && performance.now() - startedAt < 650 && Math.abs(scrollY - targetY) >= 2) {
            window.scrollTo({ top: targetY, left: restore.scroll.x, behavior: 'instant' })
          }
          const focusReady = !restore?.focusId || document.activeElement?.id === restore.focusId
          // Routes can briefly render inside the exiting wrapper, then remount
          // under the entering one. Watch that whole interval so focus is not
          // lost with the first card node. Do not refocus over a user's next Tab.
          if (performance.now() - startedAt >= 650 && (targetY === null || (Math.abs(scrollY - targetY) < 2 && focusReady))) return
        }
        if (++attempts < 150) frame = requestAnimationFrame(settle)
      }
      frame = requestAnimationFrame(settle)
    }
    return () => {
      stopped = true
      cancelAnimationFrame(frame)
      clearTimeout(saveTimer)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pagehide', save)
      save()
    }
  }, [location, navigationType])

  return null
}
