import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import nightImage from '../../assets/optimized/coast-night-1300.webp'
import nightSmall from '../../assets/optimized/coast-night-700.webp'
import { useCopy } from '../../i18n/useCopy'
import { AccentText } from '../ui/AccentText'
import './PlanTeaser.css'

// 05 Evening: the night photograph full-bleed; on desktop the text rests on the sea at the right.
export function PlanTeaser() {
  const text = useCopy()

  return (
    <section className="plan-teaser" aria-labelledby="plan-teaser-title" data-no-translate>
      <div className="plan-teaser__photo">
        <img src={nightImage} srcSet={nightSmall + ' 700w, ' + nightImage + ' 1300w'} sizes="100vw" width={1300} height={732} loading="lazy" decoding="async" alt="" />
      </div>
      <div className="coast-container plan-teaser__copy">
        <p className="home-eyebrow">{text('journey.evening')}</p>
        <h2 id="plan-teaser-title" key={text('teaser.title')} className="motion-rise" style={{ animationDelay: '70ms' }}><AccentText value={text('teaser.title')} word={text('teaser.accentWord')} tone="dark" /></h2>
        <div className="plan-teaser__horizon" aria-hidden="true" />
        <p>{text('teaser.intro')}</p>
        <Link className="coast-focus plan-teaser__all" to="/plan">
          {text('teaser.action')} <ArrowRight size={20} aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
