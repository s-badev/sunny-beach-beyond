import { ArrowLeft } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useCopy } from '../../i18n/useCopy'
import { readNavigationOrigin } from '../../lib/navigationContext'
import './BackLink.css'

export function BackLink({ variant = 'default' }: { variant?: 'default' | 'hero' }) {
  const { state } = useLocation()
  const text = useCopy()
  const origin = readNavigationOrigin(state)
  const target = origin?.from ?? '/discover'
  const label = origin ? (origin.view ? `${text('nav.backTo')} ${text(`discover.${origin.view}`)}` : text('nav.back')) : text('nav.discover')
  const link = (
    <Link className={variant === 'hero' ? 'plan-back__link plan-back__link--hero' : 'plan-back__link'} to={target} replace={!!origin}
      state={origin?.scroll ? { navigationReturn: { path: target, scroll: origin.scroll, focusId: origin.focusId } } : undefined}>
      <ArrowLeft size={18} aria-hidden="true" /> {label}
    </Link>
  )
  if (variant === 'hero') return <div className="plan-back plan-back--hero" data-no-translate>{link}</div>
  return <div className="plan-back" data-no-translate><div className="coast-container">{link}</div></div>
}
