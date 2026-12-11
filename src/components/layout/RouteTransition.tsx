import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import './RouteTransition.css'

type RouteTransitionProps = {
  children: ReactNode
}

// Enter-only CSS transition keyed by pathname.
// Avoids AnimatePresence mode="wait" around lazy <Suspense><Routes>, which can leave
// the exiting wrapper stuck at opacity: 0 when a nested route suspends or contains motion.
export function RouteTransition({ children }: RouteTransitionProps) {
  const { pathname } = useLocation()

  return (
    <div key={pathname} className="route-transition">
      {children}
    </div>
  )
}
