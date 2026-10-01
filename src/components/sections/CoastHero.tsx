import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import heroMobile from '../../assets/optimized/hero-mobile-640.webp'
import hero960 from '../../assets/optimized/hero-desktop-960.webp'
import hero1440 from '../../assets/optimized/hero-desktop-1440.webp'
import hero1672 from '../../assets/optimized/hero-desktop-1672.webp'
import { useCopy } from '../../i18n/useCopy'
import { AccentText } from '../ui/AccentText'
import './CoastHero.css'

const easeOut = [0.22, 1, 0.36, 1] as const

export function CoastHero() {
  const text = useCopy()
  const reducedMotion = useReducedMotion()

  return (
    <section className="coast-hero" aria-labelledby="coast-hero-title" data-no-translate>
      <motion.div
        className="coast-hero__media"
        initial={reducedMotion ? false : { scale: 1.02 }}
        animate={reducedMotion ? undefined : { scale: 1 }}
        transition={{ duration: .9, ease: easeOut }}
      >
        <picture>
          <source media="(max-width: 639px)" srcSet={heroMobile} sizes="100vw" width={640} height={900} type="image/webp" />
          <img
            src={hero960}
            srcSet={`${hero960} 960w, ${hero1440} 1440w, ${hero1672} 1672w`}
            sizes="100vw"
            width={1672}
            height={941}
            alt={text('hero.imageAlt')}
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </picture>
      </motion.div>
      <div className="coast-hero__shade" aria-hidden="true" />
      <div className="coast-container coast-hero__content">
        <div className="coast-hero__copy">
          <p className="coast-hero__eyebrow">{text('hero.eyebrow')}</p>
          <h1 id="coast-hero-title" key={text('hero.title')} className="motion-rise" style={{ animationDelay: '70ms' }}>{text('hero.title')}{' '}<span className="coast-hero__second-line"><AccentText value={text('hero.titleAccent')} word={text('hero.accentWord')} tone="dark" /></span></h1>
          <p className="motion-rise" style={{ animationDelay: '140ms' }}>{text('hero.body')}</p>
          <div className="coast-hero__actions motion-rise" style={{ animationDelay: '210ms' }}>
            <Link className="coast-focus coast-hero__action coast-hero__action--primary" to="/discover">
              {text('hero.explore')} <ArrowRight size={19} aria-hidden="true" />
            </Link>
            <Link className="coast-focus coast-hero__action coast-hero__action--secondary" to="/plan">
              {text('hero.plan')} <ArrowRight size={19} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
