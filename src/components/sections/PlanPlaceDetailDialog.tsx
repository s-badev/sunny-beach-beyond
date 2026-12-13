import { useRef, type PointerEvent, type RefObject } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Compass,
  MessageCircle,
  Moon,
  MoonStar,
  Sun,
  Sunrise,
  Sunset,
  X,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { meetCharacters } from '../../data/meetCharacters'
import { planPlaceDetails, placeSummaryKey, type PlaceTimeOfDay } from '../../data/planPlaceDetails'
import type { PlaceType } from '../../data/placeTypes'
import { fill } from '../../i18n/fill'
import { useCopy } from '../../i18n/useCopy'
import { useLanguage } from '../../i18n/useLanguage'
import { CharacterInitial } from '../meet/CharacterPortrait'
import { useModalDialog } from '../ui/useModalDialog'
import { useMotionPreference } from '../ui/useMotionPreference'
import { PlanPlacePhoto } from './PlanPlacePhoto'
import '../ui/DiscoverDetailDialog.css'
import './PlanPlaceDetailDialog.css'

type Props = { place: PlaceType; onClose: () => void; trigger: RefObject<HTMLElement | null> }

const timeIcons: Record<PlaceTimeOfDay, typeof Sun> = {
  sunrise: Sunrise,
  sun: Sun,
  sunset: Sunset,
  evening: MoonStar,
  night: Moon,
}

export function PlanPlaceDetailDialog({ place, onClose, trigger }: Props) {
  const text = useCopy()
  const { language } = useLanguage()
  const reduced = useMotionPreference()
  const detail = planPlaceDetails[place]
  const TimeIcon = timeIcons[detail.timeOfDay]
  const leaving = useRef(false)
  const down = useRef<number | null>(null)
  const [dialog, handlers] = useModalDialog(onClose, () => leaving.current ? null :
    trigger.current?.isConnected ? trigger.current : document.getElementById('plan-place-' + place) ?? document.getElementById('plan-venues-title'))
  const outside = (event: PointerEvent<HTMLDialogElement>) => {
    const panel = event.currentTarget.querySelector('.discover-dialog__panel')
    if (!panel || (event.target !== event.currentTarget && event.target !== event.currentTarget.querySelector('.discover-dialog__backdrop'))) return false
    const box = panel.getBoundingClientRect()
    return event.clientX < box.left || event.clientX >= box.right || event.clientY < box.top || event.clientY >= box.bottom
  }
  return <dialog ref={dialog} className="discover-dialog plan-place-dialog" data-presentation="compact"
    data-place-type={place} aria-labelledby="plan-place-dialog-title" data-no-translate {...handlers}
    onPointerDown={event => {
      const startsOutside = outside(event)
      down.current = startsOutside ? event.pointerId : null
      // Suppress touch's compatibility mouse event after unmount, which would steal restored focus.
      if (startsOutside) event.preventDefault()
    }}
    onPointerUp={event => { const started = down.current === event.pointerId; down.current = null; if (started && outside(event)) onClose() }}
    onPointerCancel={() => { down.current = null }}>
    <motion.div className="discover-dialog__backdrop" aria-hidden="true"
      initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : .18 }} />
    <motion.section className="discover-dialog__panel plan-place-dialog__panel" initial={reduced ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : .22, ease: 'easeOut' }}>
      <div className="discover-dialog__bar plan-place-dialog__bar">
        <span className="plan-place-dialog__eyebrow">{text('plan.venuesEyebrow')}</span>
        <button type="button" className="discover-dialog__close plan-place-dialog__close" data-autofocus onClick={onClose}>
          <span>{text('meet.close')}</span>
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div className="discover-dialog__content plan-place-dialog__content">
        <figure className="discover-dialog__media plan-place-dialog__cover">
          <PlanPlacePhoto place={place} sizes="(min-width: 768px) 640px, calc(100vw - 64px)" />
          <figcaption className="plan-place-dialog__title-band">
            <h2 id="plan-place-dialog-title">{text(`plan.place.${place}.title`)}</h2>
          </figcaption>
        </figure>
        <div className="plan-place-dialog__body">
          <div className="plan-place-dialog__intro">
            <p className="plan-place-dialog__lead">{text(placeSummaryKey(place))}</p>
            <div className="plan-place-dialog__best-pill" data-time-of-day={detail.timeOfDay}>
              <TimeIcon className="plan-place-dialog__best-icon" size={17} aria-hidden="true" />
              <span><strong>{text('plan.placeDetail.bestTimeLabel')}</strong> {text(detail.best)}</span>
            </div>
          </div>

          <section className="plan-place-dialog__section" aria-labelledby="plan-place-choose">
            <h3 id="plan-place-choose" className="plan-place-dialog__heading">
              <Compass className="plan-place-dialog__heading-icon" size={19} aria-hidden="true" />
              <span>{text('plan.placeDetail.choose')}</span>
            </h3>
            <ol className="plan-place-dialog__steps">
              {detail.choose.map((key, index) => (
                <li key={key}>
                  <span className="plan-place-dialog__step-num" aria-hidden="true">{index + 1}</span>
                  <span className="plan-place-dialog__step-text">{text(key)}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="plan-place-dialog__watch" aria-labelledby="plan-place-watch">
            <h3 id="plan-place-watch" className="plan-place-dialog__heading plan-place-dialog__heading--watch">
              <AlertTriangle className="plan-place-dialog__watch-icon" size={18} aria-hidden="true" />
              <span>{text('plan.placeDetail.watch')}</span>
            </h3>
            <ul className="plan-place-dialog__watch-list">
              {detail.watch.map(key => <li key={key}>{text(key)}</li>)}
            </ul>
          </section>

          <section className="plan-place-dialog__section plan-place-dialog__section--ask" aria-labelledby="plan-place-ask">
            <h3 id="plan-place-ask" className="plan-place-dialog__heading">
              <MessageCircle className="plan-place-dialog__heading-icon" size={19} aria-hidden="true" />
              <span>{text('plan.placeDetail.ask')}</span>
            </h3>
            <ul className="plan-place-dialog__ask">
              {detail.ask.map(item => {
                const character = meetCharacters.find(candidate => candidate.id === item.characterId)
                if (!character) return null
                return (
                  <li key={character.id} className="plan-place-dialog__ask-card">
                    <div className="plan-place-dialog__ask-person">
                      <CharacterInitial character={character} />
                      <div>
                        <h4>{character.name[language]}</h4>
                        <p>{character.craft[language]}</p>
                      </div>
                    </div>
                    <span className="plan-place-dialog__quote-mark" aria-hidden="true">“</span>
                    <blockquote className="plan-place-dialog__quote">{text(item.quote)}</blockquote>
                    <Link
                      className="plan-place-dialog__talk"
                      to={`/guess?char=${character.id}`}
                      onClick={event => {
                        if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) leaving.current = true
                      }}
                    >
                      <span>{fill(text('plan.placeDetail.talk'), { name: character.name[language] })}</span>
                      <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>
      </div>
    </motion.section>
  </dialog>
}
