import { Bookmark, BookmarkCheck, Compass, Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useCopy } from '../../i18n/useCopy'
import { fill } from '../../i18n/fill'
import { useLanguage } from '../../i18n/useLanguage'
import { useSavedPlaces } from '../../saved/useSavedPlaces'
import { SavedPanel } from './SavedPanel'
import './Nav.css'

export function Nav() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { language, setLanguage } = useLanguage()
  const text = useCopy()
  const location = useLocation()
  const headerRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const savedButtonRef = useRef<HTMLButtonElement>(null)
  const { ids } = useSavedPlaces()
  // The panel belongs to the page it was opened on: any navigation closes it.
  const [savedOpenAt, setSavedOpenAt] = useState<string | null>(null)
  const isSavedOpen = savedOpenAt === location.key
  const savedCount = ids.length
  const SavedIcon = savedCount ? BookmarkCheck : Bookmark

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape' || !isMenuOpen) return
      setIsMenuOpen(false)
      menuButtonRef.current?.focus()
    }

    function onOutsidePointer(event: PointerEvent) {
      if (isMenuOpen && !headerRef.current?.contains(event.target as Node)) setIsMenuOpen(false)
    }

    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onOutsidePointer)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onOutsidePointer)
    }
  }, [isMenuOpen])

  useEffect(() => {
    const media = window.matchMedia('(min-width: 768px)')
    function closeAtDesktop(event: MediaQueryListEvent) {
      if (event.matches) setIsMenuOpen(false)
    }
    media.addEventListener('change', closeAtDesktop)
    return () => media.removeEventListener('change', closeAtDesktop)
  }, [])

  const navigation = [
    { to: '/discover', label: text('nav.discover') },
    { to: '/plan', label: text('nav.plan') },
    { to: '/guess', label: text('nav.guess') },
  ]

  return (
    <>
    <header ref={headerRef} className="coast-nav" data-no-translate>
      <div className="coast-container coast-nav__bar">
        <Link className="coast-nav__brand" to="/" aria-current={location.pathname === '/' ? 'page' : undefined} onClick={() => setIsMenuOpen(false)}>
          <span className="coast-nav__mark"><Compass size={18} aria-hidden="true" /></span>
          <span>{text('nav.brand')}</span>
        </Link>
        <nav className="coast-nav__desktop" aria-label={text('nav.primary')}>
          {navigation.map((item) => <NavLink key={item.to} to={item.to} className="coast-nav__link">{item.label}</NavLink>)}
        </nav>
        <button
          ref={savedButtonRef}
          type="button"
          className="coast-nav__saved"
          aria-haspopup="dialog"
          aria-expanded={isSavedOpen}
          aria-label={fill(text('saved.navAria'), { n: savedCount })}
          onClick={() => { setIsMenuOpen(false); setSavedOpenAt(isSavedOpen ? null : location.key) }}
        >
          <SavedIcon size={20} aria-hidden="true" />
          <span className="coast-nav__saved-label">{text('saved.nav')}</span>
          {savedCount > 0 && <span className="coast-nav__saved-count" aria-hidden="true">{savedCount}</span>}
        </button>
        <div className="coast-nav__languages" role="group" aria-label={text('nav.language')}>
          {(['bg', 'en'] as const).map((option) => <button key={option} type="button" onClick={() => setLanguage(option)} aria-pressed={language === option}>{option.toUpperCase()}</button>)}
        </div>
        <button
          ref={menuButtonRef}
          type="button"
          className="coast-nav__menu-button"
          aria-label={text(isMenuOpen ? 'nav.closeMenu' : 'nav.openMenu')}
          aria-expanded={isMenuOpen}
          aria-controls="coast-mobile-nav"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
        </button>
      </div>
      {isMenuOpen && <nav id="coast-mobile-nav" className="coast-nav__mobile coast-container" aria-label={text('nav.primary')}>
        {navigation.map((item) => <NavLink key={item.to} to={item.to} className="coast-nav__mobile-link" onClick={() => setIsMenuOpen(false)}>{item.label}</NavLink>)}
      </nav>}
    </header>
    {isSavedOpen && <SavedPanel onClose={() => setSavedOpenAt(null)} returnFocusTo={savedButtonRef} />}
    </>
  )
}
