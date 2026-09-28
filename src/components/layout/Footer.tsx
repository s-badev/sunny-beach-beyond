import { Link } from 'react-router-dom'
import { useCopy } from '../../i18n/useCopy'
import './Footer.css'

export function Footer() {
  const text = useCopy()

  return (
    <footer className="coast-footer" data-no-translate>
      <div className="coast-container coast-footer__inner">
        <div>
          <Link className="coast-footer__brand" to="/">{text('nav.brand')}</Link>
          <p>{text('footer.coast')}</p>
        </div>
        <nav aria-label={text('nav.primary')}>
          <Link to="/discover">{text('nav.discover')}</Link>
          <Link to="/plan">{text('nav.plan')}</Link>
        </nav>
        <small>© {new Date().getFullYear()} {text('nav.brand')}</small>
      </div>
    </footer>
  )
}
