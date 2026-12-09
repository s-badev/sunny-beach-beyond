import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCopy } from '../../i18n/useCopy'
import { AccentText } from '../ui/AccentText'
import './PlaceStory.css'

// The Nessebar pause: type only, set in the deep twilight between the coast scene and the night.
export function PlaceStory() {
  const text = useCopy()

  return (
    <section className="place-story" aria-labelledby="place-story-title" data-no-translate>
      <div className="coast-container place-story__layout">
        <div className="place-story__heading">
          <p className="home-eyebrow">{text('story.label')}</p>
          <h2 id="place-story-title" key={text('story.title')} className="motion-rise" style={{ animationDelay: '70ms' }}><AccentText value={text('story.title')} word={text('story.accentWord')} /></h2>
        </div>
        <div className="place-story__body">
          <p>{text('story.body')}</p>
          <Link className="coast-focus" to="/discover?view=places&area=nessebar">
            {text('story.action')} <ArrowUpRight size={21} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
