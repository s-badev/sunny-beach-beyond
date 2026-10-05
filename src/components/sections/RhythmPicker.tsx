import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import beachImage from '../../assets/optimized/coast-beach-1200.webp'
import beachSmall from '../../assets/optimized/coast-beach-700.webp'
import marinaImage from '../../assets/optimized/coast-marina-1300.webp'
import marinaSmall from '../../assets/optimized/coast-marina-700.webp'
import nessebarImage from '../../assets/optimized/coast-nessebar-1500.webp'
import nessebarSmall from '../../assets/optimized/coast-nessebar-700.webp'
import nightImage from '../../assets/optimized/coast-night-1300.webp'
import nightSmall from '../../assets/optimized/coast-night-700.webp'
import { CoastMark } from '../ui/CoastMark'
import { AccentText } from '../ui/AccentText'
import { useCopy } from '../../i18n/useCopy'
import type { CopyKey } from '../../i18n/copy'
import type { PlanRhythm } from '../../lib/guideContent'
import './RhythmPicker.css'

const rhythms: {
  id: PlanRhythm
  image: string
  smallImage: string
  width: number
  height: number
  discover: string
}[] = [
  { id: 'beach', image: beachImage, smallImage: beachSmall, width: 1200, height: 900, discover: '/discover?view=beaches&area=sunny-beach' },
  { id: 'old-town', image: nessebarImage, smallImage: nessebarSmall, width: 1500, height: 643, discover: '/discover?view=places&area=nessebar' },
  { id: 'sunset', image: marinaImage, smallImage: marinaSmall, width: 1300, height: 732, discover: '/discover?view=places&area=sveti-vlas' },
  { id: 'night', image: nightImage, smallImage: nightSmall, width: 1300, height: 732, discover: '/discover?view=night&area=sunny-beach' },
]

export function RhythmPicker() {
  const [selected, setSelected] = useState<PlanRhythm>('beach')
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const reducedMotion = useReducedMotion()
  const text = useCopy()
  const active = rhythms.find((rhythm) => rhythm.id === selected) ?? rhythms[0]

  function onArrowKey(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1
      : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    event.preventDefault()
    const next = (index + step + rhythms.length) % rhythms.length
    setSelected(rhythms[next].id)
    buttons.current[next]?.focus()
  }

  // Order: heading, photograph, choices, links. Mobile reads it top to bottom; desktop places
  // the photograph in a right-hand column that bleeds to the viewport edge.
  return (
    <section id="rhythm" tabIndex={-1} className="rhythm-picker" data-rhythm={selected} aria-labelledby="rhythm-title" data-no-translate>
      <div className="rhythm-picker__layout">
        <div className="rhythm-picker__head">
          <p className="home-eyebrow">{text('journey.start')}</p>
          <h2 id="rhythm-title" key={text('rhythm.title')} className="motion-rise" style={{ animationDelay: '70ms' }}><AccentText value={text('rhythm.title')} word={text('rhythm.accentWord')} /></h2>
          <p className="rhythm-picker__intro">{text('rhythm.intro')}</p>
        </div>
        <div className="rhythm-picker__visual">
          <div className="rhythm-picker__image" aria-hidden="true">
            {rhythms.map((rhythm) => (
              <motion.img
                key={rhythm.id}
                src={rhythm.image}
                srcSet={`${rhythm.smallImage} 700w, ${rhythm.image} ${rhythm.width}w`}
                sizes="(min-width: 1024px) 56vw, 100vw"
                width={rhythm.width}
                height={rhythm.height}
                alt=""
                loading="lazy"
                initial={false}
                animate={{ opacity: selected === rhythm.id ? 1 : 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.42, ease: 'easeOut' }}
                style={{ zIndex: selected === rhythm.id ? 1 : 0 }}
              />
            ))}
          </div>
        </div>
        <div className="rhythm-picker__choices" role="group" aria-label={text('rhythm.title')}>
          {rhythms.map((rhythm, index) => (
            <button
              key={rhythm.id}
              ref={(node) => { buttons.current[index] = node }}
              type="button"
              className="rhythm-picker__choice coast-focus"
              aria-pressed={selected === rhythm.id}
              onClick={() => setSelected(rhythm.id)}
              onKeyDown={(event) => onArrowKey(event, index)}
            >
              <span className="rhythm-picker__choice-mark"><CoastMark kind={rhythm.id} /></span>
              <span className="rhythm-picker__choice-text">
                <strong>{text(`rhythm.${rhythm.id}` as CopyKey)}</strong>
                <span>{text(`rhythm.${rhythm.id}.body` as CopyKey)}</span>
              </span>
              <ArrowUpRight size={20} aria-hidden="true" />
            </button>
          ))}
        </div>
        {/* The selected choice names the rhythm; no duplicate label under the photograph. */}
        <div className="rhythm-picker__actions">
          <Link className="coast-focus" to={active.discover}>{text('rhythm.places')} <ArrowUpRight size={18} aria-hidden="true" /></Link>
          <Link className="coast-focus" to={`/plan?rhythm=${selected}`}>{text('rhythm.plan')} <ArrowUpRight size={18} aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  )
}
