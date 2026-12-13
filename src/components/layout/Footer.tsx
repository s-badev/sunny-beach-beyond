import { Link, useLocation } from 'react-router-dom'
import { useCopy } from '../../i18n/useCopy'
import './Footer.css'

export function Footer() {
  const text = useCopy()
  const location = useLocation()

  return (
    <footer className="coast-footer" data-no-translate>
      <div className="coast-container coast-footer__inner">
        <p key={location.pathname + text('footer.signoffLead')} className="coast-footer__signoff motion-fade">{text('footer.signoffLead')}<em className="accent-word accent-word--dark">{text('footer.signoffAccent')}</em></p>
        <div className="coast-footer__lower">
          <div className="coast-footer__identity">
            <Link className="coast-footer__brand" to="/">{text('nav.brand')}</Link>
            <p>{text('footer.coast')}</p>
            <p className="coast-footer__media-note">{text('footer.mediaNote')}</p>
          </div>
          <small>© {new Date().getFullYear()} {text('nav.brand')}</small>
        </div>
      </div>
    </footer>
  )
}
