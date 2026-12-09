import { useLayoutEffect, useRef } from 'react'
import { ArrowRight, Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import heroMobile from '../../assets/optimized/hero-mobile-640.webp'
import hero960 from '../../assets/optimized/hero-desktop-960.webp'
import hero1440 from '../../assets/optimized/hero-desktop-1440.webp'
import hero1672 from '../../assets/optimized/hero-desktop-1672.webp'
import { useCopy } from '../../i18n/useCopy'
import type { CopyKey } from '../../i18n/copy'
import type { AreaId } from '../../lib/guideContent'
import { startHero } from '../../motion/heroOpening'
import { AccentText } from '../ui/AccentText'
import './CoastHero.css'

// The compass is an emblem: four destinations placed around a dial, not bearings.
// Each opens the existing Discover area detail (view=areas, detail=<entry id>).
const destinations: { id: AreaId; dir: 'top' | 'right' | 'bottom' | 'left' }[] = [
  { id: 'elenite', dir: 'top' },
  { id: 'sveti-vlas', dir: 'right' },
  { id: 'nessebar', dir: 'bottom' },
  { id: 'sunny-beach', dir: 'left' },
]
// Story order for the static row (reduced motion, setup failure).
const storyOrder: AreaId[] = ['sunny-beach', 'nessebar', 'sveti-vlas', 'elenite']
const detailUrl = (id: AreaId) => `/discover?view=areas&detail=area-${id}`

// Decorative dial: restrained rings, the CoastMark compass rose and a needle with a
// gold north half. No letters or bearings.
function CompassDial() {
  return (
    <svg className="coast-compass__dial" viewBox="0 0 272 272" aria-hidden="true" focusable="false">
      <circle className="coast-compass__orbit" cx="136" cy="136" r="134" />
      <circle className="coast-compass__orbit coast-compass__orbit--dash" cx="136" cy="136" r="123" />
      <g className="coast-compass__rose" transform="translate(16 16) scale(2)">
        <circle cx="60" cy="60" r="53" opacity=".6" />
        <circle cx="60" cy="60" r="40" strokeDasharray="1 8" />
        <path d="M60 15 68 52 105 60 68 68 60 105 52 68 15 60 52 52Z" />
        <path d="m31 31 22 22m14 14 22 22M89 31 67 53M53 67 31 89" opacity=".55" />
      </g>
      <g className="coast-compass__needle">
        <path className="coast-compass__needle-south" d="M136 52L161 136L136 220L111 136Z" />
        <path className="coast-compass__needle-north" d="M136 52L161 136H111Z" />
        <circle className="coast-compass__hub" cx="136" cy="136" r="7" />
      </g>
    </svg>
  )
}

export function CoastHero() {
  const text = useCopy()
  const heroRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    if (!heroRef.current) return
    return startHero(heroRef.current)
  }, [])

  return (
    <section ref={heroRef} className="coast-hero" aria-labelledby="coast-hero-title" data-no-translate>
      <div className="coast-hero__media">
        <div className="coast-hero__parallax">
          <div className="coast-hero__zoom">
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
          </div>
        </div>
      </div>
      <div className="coast-hero__shade" aria-hidden="true" />
      <div className="coast-hero__photo-fade" aria-hidden="true" />
      <div className="coast-container coast-hero__content">
        <div className="coast-hero__copy">
          <p className="coast-hero__eyebrow">{text('hero.eyebrow')}</p>
          <h1 id="coast-hero-title">
            <span className="coast-hero__line"><span className="coast-hero__line-content">{text('hero.title')}</span></span>{' '}
            <span className="coast-hero__line coast-hero__second-line"><span className="coast-hero__line-content"><AccentText value={text('hero.titleAccent')} word={text('hero.accentWord')} tone="dark" /></span></span>
          </h1>
          <p className="coast-hero__body">{text('hero.body')}</p>
          <div className="coast-hero__actions">
            <Link className="coast-focus coast-hero__action coast-hero__action--primary" to="/discover">
              {text('hero.explore')} <ArrowRight size={19} aria-hidden="true" />
            </Link>
            <Link className="coast-focus coast-hero__action coast-hero__action--secondary" to="/plan">
              {text('hero.plan')} <ArrowRight size={19} aria-hidden="true" />
            </Link>
            <Link className="coast-focus coast-hero__action coast-hero__action--secondary" to="/guess">
              {text('nav.guess')} <ArrowRight size={19} aria-hidden="true" />
            </Link>
          </div>
          {/* Static form of the four destinations: reduced motion, unsupported setup or failure. */}
          <nav className="coast-hero__destinations" aria-label={text('hero.compassLabel')}>
            <span className="coast-hero__destinations-mark" aria-hidden="true"><Compass size={18} /></span>
            {storyOrder.map(id => <Link key={id} className="coast-focus coast-hero__chip" to={detailUrl(id)}>{text(`area.${id}` as CopyKey)}</Link>)}
          </nav>
        </div>
      </div>
      {/* Live compass over the sea. The dial is decorative; the four links are the interaction. */}
      <div className="coast-compass">
        <div className="coast-compass__group">
          <div className="coast-compass__enter">
            <div className="coast-compass__halo" aria-hidden="true" />
            <CompassDial />
          </div>
          <nav className="coast-compass__destinations" aria-label={text('hero.compassLabel')}>
            {destinations.map(({ id, dir }) => (
              <Link key={id} className="coast-compass__label" data-dir={dir} to={detailUrl(id)}>{text(`area.${id}` as CopyKey)}</Link>
            ))}
          </nav>
        </div>
      </div>
    </section>
  )
}
