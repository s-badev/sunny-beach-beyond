import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import dayImage from '../../assets/optimized/coast-day-1200.webp'
import daySmall from '../../assets/optimized/coast-day-700.webp'
import eleniteDesktop from '../../assets/optimized/coast-elenite-1200.webp'
import eleniteMobile from '../../assets/optimized/coast-elenite-640.webp'
import marinaImage from '../../assets/optimized/coast-marina-1300.webp'
import marinaSmall from '../../assets/optimized/coast-marina-700.webp'
import nessebarImage from '../../assets/optimized/coast-nessebar-1500.webp'
import nessebarSmall from '../../assets/optimized/coast-nessebar-700.webp'
import { areaStories } from '../../data/areaStories'
import { useLanguage } from '../../i18n/useLanguage'
import { useCopy } from '../../i18n/useCopy'
import { AccentText } from '../ui/AccentText'
import type { CopyKey } from '../../i18n/copy'
import type { AreaId } from '../../lib/guideContent'
import './CoastChapters.css'

const chapters: {
  id: AreaId
  image?: string
  smallImage?: string
  mobileImage?: string
  width?: number
  height?: number
  mobileWidth?: number
  mobileHeight?: number
  discover: string
}[] = [
  { id: 'sunny-beach', image: dayImage, smallImage: daySmall, width: 1200, height: 900, discover: '/discover?view=areas&area=sunny-beach' },
  { id: 'nessebar', image: nessebarImage, smallImage: nessebarSmall, width: 1500, height: 643, discover: '/discover?view=areas&area=nessebar' },
  { id: 'sveti-vlas', image: marinaImage, smallImage: marinaSmall, width: 1300, height: 732, discover: '/discover?view=areas&area=sveti-vlas' },
  { id: 'elenite', image: eleniteDesktop, mobileImage: eleniteMobile, width: 1200, height: 607, mobileWidth: 640, mobileHeight: 480, discover: '/discover?view=areas&area=elenite' },
]

export function CoastChapters() {
  const [active, setActive] = useState<AreaId>('sunny-beach')
  const chapterRefs = useRef<(HTMLElement | null)[]>([])
  const reducedMotion = useReducedMotion()
  const text = useCopy()
  const { language } = useLanguage()

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 768px)')
    let observer: IntersectionObserver | undefined

    function observe() {
      observer?.disconnect()
      if (!desktop.matches) return
      observer = new IntersectionObserver(() => {
        const center = window.innerHeight * .52
        const nearest = chapterRefs.current
          .map((node, index) => ({ node, index }))
          .filter((entry): entry is { node: HTMLElement; index: number } => Boolean(entry.node))
          .sort((a, b) => {
            const first = a.node.getBoundingClientRect()
            const second = b.node.getBoundingClientRect()
            return Math.abs(first.top + first.height / 2 - center) - Math.abs(second.top + second.height / 2 - center)
          })[0]
        if (nearest) setActive(chapters[nearest.index].id)
      }, { threshold: [0, .2, .5], rootMargin: '-15% 0px -15% 0px' })
      chapterRefs.current.forEach((node) => { if (node) observer?.observe(node) })
    }

    observe()
    desktop.addEventListener('change', observe)
    return () => {
      observer?.disconnect()
      desktop.removeEventListener('change', observe)
    }
  }, [])

  return (
    <section className="coast-chapters" aria-labelledby="coast-chapters-title" data-no-translate>
      <div className="coast-container">
        <div className="coast-chapters__intro">
          <div>
            <p className="home-eyebrow">{text('journey.coast')}</p>
            <h2 id="coast-chapters-title" key={text('chapters.title')} className="motion-rise" style={{ animationDelay: '70ms' }}><AccentText value={text('chapters.title')} word={text('chapters.accentWord')} /></h2>
          </div>
          <p>{text('chapters.intro')}</p>
        </div>
        <div className="coast-chapters__layout">
          <div className="coast-chapters__sticky">
            {chapters.map((chapter) => chapter.image ? (
              <motion.img
                key={chapter.id}
                src={chapter.image}
                srcSet={chapter.smallImage ? `${chapter.smallImage} 700w, ${chapter.image} ${chapter.width}w` : undefined}
                sizes={chapter.smallImage ? "(min-width: 768px) 45vw, calc(100vw - 40px)" : undefined}
                className={chapter.id === 'elenite' ? 'coast-chapters__elenite-image' : undefined}
                aria-hidden={chapter.id !== 'elenite' || active !== 'elenite'}
                width={chapter.width}
                height={chapter.height}
                alt={chapter.id === 'elenite' ? text('chapters.elenite.imageAlt') : ''}
                loading="lazy"
                initial={false}
                animate={{ opacity: active === chapter.id ? 1 : 0 }}
                transition={{ duration: reducedMotion ? 0 : .46, ease: 'easeOut' }}
                style={{ zIndex: active === chapter.id ? 1 : 0 }}
              />
            ) : (
              <motion.div
                key={chapter.id}
                className="coast-chapters__type-image"
                initial={false}
                animate={{ opacity: active === chapter.id ? 1 : 0 }}
                transition={{ duration: reducedMotion ? 0 : .46, ease: 'easeOut' }}
                style={{ zIndex: active === chapter.id ? 1 : 0 }}
              >
                <span>{text('area.elenite')}</span>
              </motion.div>
            ))}
          </div>
          <div className="coast-chapters__list">
            {chapters.map((chapter, index) => (
              <article
                key={chapter.id}
                ref={(node) => { chapterRefs.current[index] = node }}
                className="coast-chapters__chapter"
                data-active={active === chapter.id}
              >
                <div className="coast-chapters__mobile-image">
                  {chapter.image ? <img src={chapter.mobileImage ?? chapter.image} srcSet={!chapter.mobileImage && chapter.smallImage ? `${chapter.smallImage} 700w, ${chapter.image} ${chapter.width}w` : undefined} sizes={!chapter.mobileImage && chapter.smallImage ? "calc(100vw - 40px)" : undefined} width={chapter.mobileWidth ?? chapter.width} height={chapter.mobileHeight ?? chapter.height} alt={chapter.id === 'elenite' ? text('chapters.elenite.imageAlt') : ''} loading="lazy" />
                    : <div className="coast-chapters__type-image"><span>{text('area.elenite')}</span></div>}
                </div>
                <h3>{text(`area.${chapter.id}` as CopyKey)}</h3>
                <p>{areaStories[chapter.id].chapter[language]}</p>
                {areaStories[chapter.id].fact && <p className="coast-chapters__fact">{areaStories[chapter.id].fact?.[language]}</p>}
                <Link className="coast-focus coast-chapters__action" to={chapter.discover}>
                  {text(`chapters.${chapter.id}.action` as CopyKey)} <ArrowUpRight size={20} aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
