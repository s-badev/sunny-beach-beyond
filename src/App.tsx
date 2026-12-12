import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { importWithRecovery } from './lib/routeRecovery'
import { RouteErrorBoundary } from './components/layout/RouteErrorBoundary'
import { Footer } from './components/layout/Footer'
import { BackToTop } from './components/navigation/BackToTop'
import { Nav } from './components/layout/Nav'
import { RouteTransition } from './components/layout/RouteTransition'
import { ScrollToTop } from './components/navigation/ScrollToTop'
import { useLanguage } from './i18n/useLanguage'
import { areaIds, planRhythms } from './lib/guideContent'
import { legacyRouteDestinations } from './lib/legacyRoutes'
import { SavedPlacesProvider } from './saved/SavedPlacesProvider'

const HomePage = lazy(() => importWithRecovery(() => import('./pages/HomePage').then((module) => ({ default: module.HomePage }))))
const DiscoverPage = lazy(() => importWithRecovery(() => import('./pages/DiscoverPage').then((module) => ({ default: module.DiscoverPage }))))
const PlanPage = lazy(() => importWithRecovery(() => import('./pages/PlanPage').then((module) => ({ default: module.PlanPage }))))
const GuessPage = lazy(() => importWithRecovery(() => import('./pages/GuessPage').then((module) => ({ default: module.GuessPage }))))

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
  const { language } = useLanguage()
  const { pathname } = useLocation()

  return (
    <SavedPlacesProvider>
      <a className="skip-link" href="#main-content">{language === 'bg' ? 'Към основното съдържание' : 'Skip to main content'}</a>
      <ScrollToTop />
      <Nav />
      <main id="main-content" tabIndex={-1}>
        <RouteErrorBoundary key={pathname}>
          <RouteTransition>
            <Suspense fallback={<div className="coast-container app-loading" role="status">{language === 'bg' ? 'Зареждане…' : 'Loading…'}</div>}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/discover" element={<DiscoverPage />} />
                <Route path="/plan" element={<PlanPage />} />
                <Route path="/guess" element={<GuessPage />} />
                {Object.entries(legacyRouteDestinations).map(([path, destination]) => <Route key={path} path={path} element={<LegacyRedirect destination={destination} />} />)}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </RouteTransition>
        </RouteErrorBoundary>
      </main>
      <Footer />
      <BackToTop />
    </SavedPlacesProvider>
  )
}

export default App
