import { lazy, Suspense, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Footer } from './components/layout/Footer'
import { BackToTop } from './components/navigation/BackToTop'
import { Nav } from './components/layout/Nav'
import { RouteTransition } from './components/layout/RouteTransition'
import { ScrollToTop } from './components/navigation/ScrollToTop'
import { useLanguage } from './i18n/useLanguage'
import { areaIds, planRhythms } from './lib/guideContent'
import { legacyRouteDestinations } from './lib/legacyRoutes'
import type { SavedStop } from './types'

const HomePage = lazy(() => import('./pages/HomePage').then((module) => ({ default: module.HomePage })))
const DiscoverPage = lazy(() => import('./pages/DiscoverPage').then((module) => ({ default: module.DiscoverPage })))
const PlanPage = lazy(() => import('./pages/PlanPage').then((module) => ({ default: module.PlanPage })))

function LegacyRedirect({ destination }: { destination: string }) {
  const { search } = useLocation()
  const incoming = new URLSearchParams(search)
  const target = new URL(destination, window.location.origin)
  const requestedArea = incoming.get('area')
  const requestedRhythm = incoming.get('rhythm')

  if (target.pathname === '/discover' && !target.searchParams.has('area') && areaIds.some((id) => id === requestedArea)) {
    target.searchParams.set('area', requestedArea!)
  }
  if (target.pathname === '/plan' && planRhythms.some((rhythm) => rhythm === requestedRhythm)) {
    target.searchParams.set('rhythm', requestedRhythm!)
  }

  return <Navigate to={`${target.pathname}${target.search}${target.hash}`} replace />
}

function App() {
  const { language, t } = useLanguage()
  const [selectedStops, setSelectedStops] = useState<SavedStop[]>([])
  const [routeStatus, setRouteStatus] = useState('')

  function stopName(stop: SavedStop) {
    return language === 'bg' ? stop.bgName ?? t(stop.name) : stop.name
  }

  function addStop(stop: SavedStop) {
    let status = ''
    setSelectedStops((currentStops) => {
      if (currentStops.some((saved) => saved.id === stop.id)) {
        status = language === 'bg' ? `${stopName(stop)} вече е запазена.` : `${stop.name} is already saved.`
        return currentStops
      }
      if (currentStops.length >= 4) {
        status = language === 'bg'
          ? 'Можеш да запазиш до четири спирки. Премахни една в Плана, преди да добавиш друга.'
          : 'Four stops is the limit. Remove one in Plan before adding another.'
        return currentStops
      }
      status = language === 'bg' ? `${stopName(stop)} е запазена в твоя план.` : `${stop.name} saved to your plan.`
      return [...currentStops, stop]
    })
    window.setTimeout(() => setRouteStatus(status), 0)
  }

  function removeStop(id: string) {
    setSelectedStops((currentStops) => currentStops.filter((stop) => stop.id !== id))
  }

  return (
    <>
      <a className="skip-link" href="#main-content">{language === 'bg' ? 'Към основното съдържание' : 'Skip to main content'}</a>
      <ScrollToTop />
      <Nav />
      <main id="main-content" tabIndex={-1}>
        <RouteTransition>
          <Suspense fallback={<div className="coast-container app-loading" role="status">{language === 'bg' ? 'Зареждане…' : 'Loading…'}</div>}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/discover" element={<DiscoverPage selectedStops={selectedStops} onAddStop={addStop} routeStatus={routeStatus} />} />
              <Route path="/plan" element={<PlanPage selectedStops={selectedStops} onRemoveStop={removeStop} />} />
              {Object.entries(legacyRouteDestinations).map(([path, destination]) => <Route key={path} path={path} element={<LegacyRedirect destination={destination} />} />)}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </RouteTransition>
      </main>
      <Footer />
      <BackToTop />
    </>
  )
}

export default App
