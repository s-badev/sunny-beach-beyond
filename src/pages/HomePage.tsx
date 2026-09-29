import { CoastChapters } from '../components/sections/CoastChapters'
import { CoastHero } from '../components/sections/CoastHero'
import { PlaceStory } from '../components/sections/PlaceStory'
import { PlanTeaser } from '../components/sections/PlanTeaser'
import { RhythmPicker } from '../components/sections/RhythmPicker'
import './HomePage.css'

export function HomePage() {
  return (
    <div className="coast-home">
      <CoastHero />
      <RhythmPicker />
      <CoastChapters />
      <PlaceStory />
      <PlanTeaser />
    </div>
  )
}
