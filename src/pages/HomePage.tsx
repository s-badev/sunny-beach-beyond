import { CoastHero } from '../components/sections/CoastHero'
import { CoastRoute } from '../components/sections/CoastRoute'
import { PlaceStory } from '../components/sections/PlaceStory'
import { PlanTeaser } from '../components/sections/PlanTeaser'
import { RhythmPicker } from '../components/sections/RhythmPicker'
import './HomePage.css'

export function HomePage() {
  return (
    <div className="coast-home">
      <CoastHero />
      <RhythmPicker />
      <CoastRoute />
      <PlaceStory />
      <PlanTeaser />
    </div>
  )
}
