import { CoastHero } from '../components/sections/CoastHero'
import { CoastRoute } from '../components/sections/CoastRoute'
import { MeetBand } from '../components/sections/MeetBand'
import { PlaceStory } from '../components/sections/PlaceStory'
import { PlanTeaser } from '../components/sections/PlanTeaser'
import { RhythmPicker } from '../components/sections/RhythmPicker'
import './HomePage.css'

export function HomePage() {
  return (
    <div className="coast-home">
      <CoastHero />
      <RhythmPicker />
      <MeetBand />
      <CoastRoute />
      <PlaceStory />
      <PlanTeaser />
    </div>
  )
}
