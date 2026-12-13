import { useRef, type PointerEvent, type RefObject } from 'react'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { meetCharacters } from '../../data/meetCharacters'
import { planPlaceDetails, placeSummaryKey } from '../../data/planPlaceDetails'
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

export function PlanPlaceDetailDialog({ place, onClose, trigger }: Props) {
  const text = useCopy()
  const { language } = useLanguage()
  const reduced = useMotionPreference()
  const detail = planPlaceDetails[place]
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
    <motion.section className="discover-dialog__panel" initial={reduced ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : .22, ease: 'easeOut' }}>
      <div className="discover-dialog__bar">
        <span>{text('plan.venuesEyebrow')}</span>
        <button type="button" className="discover-dialog__close" data-autofocus onClick={onClose}>
          <span className="discover-dialog__desktop-close">{text('discover.closeDetails')}<X size={20} aria-hidden="true" /></span>
          <span className="discover-dialog__return"><ArrowLeft size={20} aria-hidden="true" />{text('nav.plan')}</span>
        </button>
      </div>
      <div className="discover-dialog__content">
        <figure className="discover-dialog__media">
          <PlanPlacePhoto place={place} sizes="(min-width: 1024px) 760px, calc(100vw - 32px)" />
        </figure>
        <div className="discover-dialog__copy">
          <h2 id="plan-place-dialog-title">{text(`plan.place.${place}.title`)}</h2>
          <p className="discover-dialog__lead">{text(placeSummaryKey(place))}</p>
          <section aria-labelledby="plan-place-choose">
            <h3 id="plan-place-choose">{text('plan.placeDetail.choose')}</h3>
            <ul>{detail.choose.map(key => <li key={key}>{text(key)}</li>)}</ul>
          </section>
          <section aria-labelledby="plan-place-watch">
            <h3 id="plan-place-watch">{text('plan.placeDetail.watch')}</h3>
            <ul>{detail.watch.map(key => <li key={key}>{text(key)}</li>)}</ul>
          </section>
          <section aria-labelledby="plan-place-best">
            <h3 id="plan-place-best">{text('plan.placeDetail.best')}</h3>
            <p>{text(detail.best)}</p>
          </section>
          <section aria-labelledby="plan-place-ask">
            <h3 id="plan-place-ask">{text('plan.placeDetail.ask')}</h3>
            <ul className="plan-place-dialog__ask">{detail.ask.map(item => {
              const character = meetCharacters.find(candidate => candidate.id === item.characterId)
              if (!character) return null
              return <li key={character.id}>
                <CharacterInitial character={character} />
                <div><h4>{character.name[language]}</h4><p>{character.craft[language]}</p></div>
                <blockquote>{text(item.quote)}</blockquote>
                <Link to={`/guess?char=${character.id}`} onClick={event => {
                  if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) leaving.current = true
                }}>{fill(text('plan.placeDetail.talk'), { name: character.name[language] })}<ArrowRight size={18} aria-hidden="true" /></Link>
              </li>
            })}</ul>
          </section>
        </div>
      </div>
    </motion.section>
  </dialog>
}
