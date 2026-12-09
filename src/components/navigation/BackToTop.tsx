import { ArrowUp } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useCopy } from '../../i18n/useCopy'
import './BackToTop.css'

export function BackToTop() {
  const { pathname } = useLocation()
  const text = useCopy()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [visible, setVisible] = useState(false)
  const [eveningActionVisible, setEveningActionVisible] = useState(false)
  const [footerOffset, setFooterOffset] = useState(0)

  useEffect(() => {
    let frame = 0

    function measure() {
      window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(() => {
        const footer = document.querySelector('footer.coast-footer')
        const rect = footer?.getBoundingClientRect()
        const overlap = rect ? Math.max(0, Math.min(rect.height, window.innerHeight - rect.top)) : 0
        const eveningAction = pathname === '/' && window.innerWidth < 640
          ? document.querySelector<HTMLAnchorElement>('.plan-teaser__all')
          : null
        const actionRect = eveningAction?.getBoundingClientRect()
        // Clear the full-width mobile action as it enters, before it reaches this fixed control.
        const actionInButtonZone = !!actionRect && actionRect.top < window.innerHeight - 8 && actionRect.bottom > 0
        if (actionInButtonZone && buttonRef.current === document.activeElement) {
          // Keep keyboard focus on a visible action before removing the floating button.
          if (eveningAction) {
            eveningAction.dataset.backToTopFocus = 'true'
            eveningAction.focus()
          }
        }
        setVisible(window.scrollY > window.innerHeight)
        setEveningActionVisible(actionInButtonZone)
        setFooterOffset(Math.round(overlap))
      })
    }

    measure()
    window.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
    }
  }, [pathname])

  if (!visible || eveningActionVisible) return null

  function scrollToTop() {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' })
    document.querySelector<HTMLElement>('.coast-nav__brand')?.focus({ preventScroll: true })
  }

  return (
    <button
      type="button"
      ref={buttonRef}
      className="back-to-top"
      aria-label={text('nav.backToTop')}
      title={text('nav.backToTop')}
      style={{ bottom: 'calc(' + footerOffset + 'px + max(16px, env(safe-area-inset-bottom)))' }}
      onClick={scrollToTop}
      data-no-translate
    >
      <ArrowUp size={20} aria-hidden="true" />
    </button>
  )
}
