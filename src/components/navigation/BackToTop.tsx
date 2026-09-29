import { ArrowUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useCopy } from '../../i18n/useCopy'
import './BackToTop.css'

export function BackToTop() {
  const { pathname } = useLocation()
  const text = useCopy()
  const [visible, setVisible] = useState(false)
  const [footerOffset, setFooterOffset] = useState(0)

  useEffect(() => {
    let frame = 0

    function measure() {
      window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(() => {
        const footer = document.querySelector('footer.coast-footer')
        const rect = footer?.getBoundingClientRect()
        const overlap = rect ? Math.max(0, Math.min(rect.height, window.innerHeight - rect.top)) : 0
        setVisible(window.scrollY > window.innerHeight)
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

  if (!visible) return null

  function scrollToTop() {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' })
    document.querySelector<HTMLElement>('.coast-nav__brand')?.focus({ preventScroll: true })
  }

  return (
    <button
      type="button"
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
