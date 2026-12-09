import { ArrowLeft } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useCopy } from '../../i18n/useCopy'
import { readNavigationOrigin } from '../../lib/navigationContext'
import './BackLink.css'

export function BackLink() {
  const { state } = useLocation()
  const text = useCopy()
  const origin = readNavigationOrigin(state)
  const target = origin?.from ?? '/discover'
  const label = origin ? (origin.view ? `${text('nav.backTo')} ${text(`discover.${origin.view}`)}` : text('nav.back')) : text('nav.discover')
  return <div className="plan-back" data-no-translate><div className="coast-container">
    <Link className="plan-back__link" to={target} replace={!!origin}
      state={origin?.scroll ? { navigationReturn: { path: target, scroll: origin.scroll, focusId: origin.focusId } } : undefined}>
      <ArrowLeft size={18} aria-hidden="true" /> {label}
    </Link>
  </div></div>
}
