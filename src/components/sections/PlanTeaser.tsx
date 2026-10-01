import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import nightImage from '../../assets/optimized/coast-night-1300.webp'
import nightSmall from '../../assets/optimized/coast-night-700.webp'
import { useCopy } from '../../i18n/useCopy'
import { AccentText } from '../ui/AccentText'
import './PlanTeaser.css'

export function PlanTeaser() {
  const text = useCopy()

  return (
    <section className="plan-teaser" aria-labelledby="plan-teaser-title" data-no-translate>
      <div className="coast-container plan-teaser__layout">
        <div className="plan-teaser__intro">
          <p className="home-eyebrow">{text('journey.evening')}</p>
          <h2 id="plan-teaser-title" key={text('teaser.title')} className="motion-rise" style={{ animationDelay: '70ms' }}><AccentText value={text('teaser.title')} word={text('teaser.accentWord')} tone="dark" /></h2>
          <p>{text('teaser.intro')}</p>
          <Link className="coast-focus plan-teaser__all" to="/plan">
            {text('teaser.action')} <ArrowUpRight size={20} aria-hidden="true" />
          </Link>
        </div>
        <img className="plan-teaser__image" src={nightImage} srcSet={nightSmall + ' 700w, ' + nightImage + ' 1300w'} sizes="(min-width: 900px) 50vw, calc(100vw - 40px)" width={1300} height={732} loading="lazy" alt="" />
      </div>
    </section>
  )
}
