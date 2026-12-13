import { Component, type ReactNode } from 'react'
import { useCopy } from '../../i18n/useCopy'

function RouteErrorMessage() {
  const text = useCopy()
  return <section className="coast-container app-loading" role="alert" data-route-error data-no-translate>
    <h1>{text('route.errorTitle')}</h1>
    <p>{text('route.errorBody')}</p>
    <button type="button" className="choice-chip" onClick={() => window.location.reload()}>
      {text('route.retry')}
    </button>
  </section>
}

export class RouteErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? <RouteErrorMessage /> : this.props.children
  }
}
