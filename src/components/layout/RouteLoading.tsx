import { useEffect, type ReactNode } from 'react'
import { useCopy } from '../../i18n/useCopy'
import './RouteLoading.css'

export function RouteLoading() {
  const text = useCopy()
  return <section className="route-loading" role="status" aria-live="polite" aria-busy="true" data-no-translate>
    <div className="coast-container">
      <span className="route-loading__mark" aria-hidden="true">✦</span>
      <h1>{text('route.loading')}</h1>
      <p>{text('route.loadingBody')}</p>
      <span className="route-loading__line" aria-hidden="true" />
    </div>
  </section>
}

export function RouteReady({ children, onReady }: { children: ReactNode; onReady: () => () => void }) {
  // This effect commits only after the Suspense subtree has actually loaded.
  useEffect(onReady, [onReady])
  return children
}
