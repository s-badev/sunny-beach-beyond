import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import heroMobile from '../../assets/optimized/hero-mobile-640.webp'
import hero960 from '../../assets/optimized/hero-desktop-960.webp'
import hero1440 from '../../assets/optimized/hero-desktop-1440.webp'
import hero1672 from '../../assets/optimized/hero-desktop-1672.webp'
import { useCopy } from '../../i18n/useCopy'
import './CoastHero.css'

const easeOut = [0.22, 1, 0.36, 1] as const

export function CoastHero() {
  const text = useCopy()
  const reducedMotion = useReducedMotion()

  return (
    <section className="coast-hero" aria-labelledby="coast-hero-title" data-no-translate>
      <motion.div
        className="coast-hero__media"
        initial={reducedMotion ? false : { scale: 1.035 }}
        animate={reducedMotion ? undefined : { scale: 1 }}
        transition={{ duration: 1.2, ease: easeOut }}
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
        <motion.div
          className="coast-hero__copy"
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: easeOut }}
        >
          <h1 id="coast-hero-title">{text('hero.title')}</h1>
          <p>{text('hero.body')}</p>
          <div className="coast-hero__actions">
            <Link className="coast-focus coast-hero__action coast-hero__action--primary" to="/discover">
              {text('hero.explore')} <ArrowRight size={19} aria-hidden="true" />
            </Link>
            <Link className="coast-focus coast-hero__action coast-hero__action--secondary" to="/plan">
              {text('hero.plan')} <ArrowRight size={19} aria-hidden="true" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
