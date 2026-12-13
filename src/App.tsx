import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { RouteLoading, RouteReady } from './components/layout/RouteLoading'
import { routeImports, scheduleRoutePrefetch } from './lib/routeImports'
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

const HomePage = lazy(() => importWithRecovery(routeImports.home))
const DiscoverPage = lazy(() => importWithRecovery(routeImports.discover))
const PlanPage = lazy(() => importWithRecovery(routeImports.plan))
const GuessPage = lazy(() => importWithRecovery(routeImports.guess))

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
          <Suspense fallback={<RouteLoading />}>
            <RouteReady onReady={scheduleRoutePrefetch}>
              <RouteTransition>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/discover" element={<DiscoverPage />} />
                  <Route path="/plan" element={<PlanPage />} />
                  <Route path="/guess" element={<GuessPage />} />
                  {Object.entries(legacyRouteDestinations).map(([path, destination]) => <Route key={path} path={path} element={<LegacyRedirect destination={destination} />} />)}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </RouteTransition>
            </RouteReady>
          </Suspense>
        </RouteErrorBoundary>
      </main>
      <Footer />
      <BackToTop />
    </SavedPlacesProvider>
  )
}

export default App
