import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
      return
    }

    const id = decodeURIComponent(hash.slice(1))
    let observer: MutationObserver | null = null
    function focusTarget() {
      const target = document.getElementById(id)
      if (!target) return false
      target.focus({ preventScroll: true })
      target.scrollIntoView({ behavior: 'instant', block: 'start' })
      observer?.disconnect()
      return true
    }

    if (!focusTarget()) {
      observer = new MutationObserver(focusTarget)
      observer.observe(document.body, { childList: true, subtree: true })
    }
    return () => observer?.disconnect()
  }, [pathname, hash])

  return null
}
