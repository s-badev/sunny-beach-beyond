import { useLayoutEffect, useRef } from 'react'
import { CoastHero } from '../components/sections/CoastHero'
import { CoastRoute } from '../components/sections/CoastRoute'
import { PlaceStory } from '../components/sections/PlaceStory'
import { PlanTeaser } from '../components/sections/PlanTeaser'
import { RhythmPicker } from '../components/sections/RhythmPicker'
import { startHomeOverlap } from '../motion/homeOverlap'
import './HomePage.css'

export function HomePage() {
  const opening = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!opening.current) return
    try {
      return startHomeOverlap(opening.current)
    } catch (error) {
      // The unenhanced markup remains in normal flow and fully usable.
      console.error('Homepage overlap unavailable; showing normal flow.', error)
      delete opening.current.dataset.overlap
    }
  }, [])

  return (
    <div className="coast-home">
      <div ref={opening} className="coast-home__opening">
        <div className="coast-home__hero-stage">
          <div className="coast-home__hero-depth"><CoastHero /></div>
        </div>
        <RhythmPicker />
      </div>
      <CoastRoute />
      <PlaceStory />
      <PlanTeaser />
    </div>
  )
}
