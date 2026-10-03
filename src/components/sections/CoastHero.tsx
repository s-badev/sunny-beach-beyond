import { useLayoutEffect, useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import heroMobile from '../../assets/optimized/hero-mobile-640.webp'
import hero960 from '../../assets/optimized/hero-desktop-960.webp'
import hero1440 from '../../assets/optimized/hero-desktop-1440.webp'
import hero1672 from '../../assets/optimized/hero-desktop-1672.webp'
import { useCopy } from '../../i18n/useCopy'
import { AccentText } from '../ui/AccentText'
import './CoastHero.css'

const easeOut = 'cubic-bezier(.22, 1, .36, 1)'
const easeReveal = 'cubic-bezier(.76, 0, .24, 1)'
let openingPlayed = false

export function CoastHero() {
  const text = useCopy()
  const heroRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const hero = heroRef.current
    if (!hero) return
    const media = hero.querySelector<HTMLElement>('.coast-hero__media')
    const zoom = hero.querySelector<HTMLElement>('.coast-hero__zoom')
    const parallax = hero.querySelector<HTMLElement>('.coast-hero__parallax')
    const lines = [...hero.querySelectorAll<HTMLElement>('.coast-hero__line-content')]
    const body = hero.querySelector<HTMLElement>('.coast-hero__body')
    const actions = hero.querySelector<HTMLElement>('.coast-hero__actions')
    if (!media || !zoom || !parallax || !body || !actions || lines.length !== 2) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const desktop = window.matchMedia('(min-width: 1024px)')
    const animations: Animation[] = []
    let observer: IntersectionObserver | undefined
    let visible = false
    let frame = 0
    let parallaxActive = false

    const cancelOpening = () => {
      animations.forEach(animation => animation.cancel())
      animations.length = 0
    }
    const updateParallax = () => {
      frame = 0
      if (!visible || !parallaxActive) return
      const rect = hero.getBoundingClientRect()
      const progress = Math.min(1, Math.max(0, -rect.top / rect.height))
      parallax.style.transform = `translate3d(0, ${Math.round(progress * rect.height * .05)}px, 0)`
    }
    const onScroll = () => {
      if (!frame && visible && parallaxActive) frame = requestAnimationFrame(updateParallax)
    }
    const updateMode = () => {
      parallaxActive = desktop.matches && !reduce.matches
      if (reduce.matches) cancelOpening()
      if (!parallaxActive) parallax.style.transform = ''
      else onScroll()
    }

    // Default markup is fully visible. WAAPI installs the opening before paint;
    // if setup fails, cancelling leaves the same complete static presentation.
    if (!openingPlayed && !reduce.matches && window.scrollY < 24 && typeof media.animate === 'function') {
      try {
        const mobile = !desktop.matches
        const play = (element: HTMLElement, keyframes: Keyframe[], duration: number, delay = 0, easing = easeOut) => {
          const animation = element.animate(keyframes, { duration, delay, easing, fill: 'both' })
          animations.push(animation)
          animation.onfinish = () => {
            animation.cancel()
            const index = animations.indexOf(animation)
            if (index >= 0) animations.splice(index, 1)
          }
        }
        play(media, [
          { clipPath: 'inset(30% 0 68% 0)' },
          { clipPath: 'inset(0 0 0 0)' },
        ], mobile ? 850 : 1200, 0, easeReveal)
        play(zoom, [{ transform: 'scale(1.10)' }, { transform: 'scale(1)' }], mobile ? 1150 : 1700)
        lines.forEach((line, index) => play(line, [
          { transform: 'translateY(110%)' },
          { transform: 'translateY(0)' },
        ], mobile ? 720 : 900, (mobile ? 100 : 150) + index * (mobile ? 90 : 120)))
        play(body, [
          { opacity: 0, transform: 'translateY(14px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ], mobile ? 500 : 620, mobile ? 410 : 620)
        play(actions, [
          { opacity: 0, transform: 'translateY(14px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ], mobile ? 500 : 600, mobile ? 470 : 670)
        openingPlayed = true
      } catch {
        cancelOpening()
      }
    }

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        visible = entries[0]?.isIntersecting ?? false
        if (visible) onScroll()
      })
      observer.observe(hero)
    } else {
      visible = true
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    reduce.addEventListener('change', updateMode)
    desktop.addEventListener('change', updateMode)
    updateMode()

    return () => {
      observer?.disconnect()
      cancelAnimationFrame(frame)
      cancelOpening()
      parallax.style.transform = ''
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      reduce.removeEventListener('change', updateMode)
      desktop.removeEventListener('change', updateMode)
    }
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
          </div>
        </div>
      </div>
    </section>
  )
}
