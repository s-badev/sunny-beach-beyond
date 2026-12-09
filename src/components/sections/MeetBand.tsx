import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { findCharacter } from '../../lib/meet'
import { useCopy } from '../../i18n/useCopy'
import { CharacterCard } from '../meet/CharacterCard'
import '../meet/meet.css'

// Four of the twenty characters as a teaser, with a way to see them all.
const teaser = ['dancho', 'ruska', 'mitko', 'iveta']

export function MeetBand() {
  const text = useCopy()
  return (
    <section className="meet-band" aria-labelledby="meet-band-title" data-no-translate>
      <div className="coast-container">
        <div className="meet-band__top">
          <div>
            <p className="meet-band__kicker">{text('meet.bandKicker')}</p>
            <h2 id="meet-band-title">{text('meet.titleLead')} <em>{text('meet.titleAccent')}</em></h2>
            <p className="meet-band__body">{text('meet.bandBody')}</p>
          </div>
          <Link className="meet-band__all" to="/guess">{text('meet.seeAll')} <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
        <div className="meet-grid">
          {teaser.map(id => { const character = findCharacter(id); return character ? <CharacterCard key={id} character={character} context="home" headingLevel={3} /> : null })}
        </div>
      </div>
    </section>
  )
}
