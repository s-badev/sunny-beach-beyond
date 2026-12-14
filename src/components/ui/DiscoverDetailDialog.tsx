import { useAnimate } from 'framer-motion'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type RefObject } from 'react'
import { Link } from 'react-router-dom'
import { presentationMedia } from './discoverPresentation'
import { slotIdForEntry } from '../../data/mediaSlots'
import { richKeys } from '../../data/placeDescriptions'
import { detailUrl } from '../../saved/savedPlaces'
import { MediaSlot } from './MediaSlot'
import { AreaStoryDetails } from './AreaStoryDetails'
import { useMotionPreference } from './useMotionPreference'
import { useCopy } from '../../i18n/useCopy'
import { SavedLiveRegion } from '../../saved/SavedLiveRegion'
import { SaveButton } from '../../saved/SaveButton'
import { useLanguage } from '../../i18n/useLanguage'
import { charactersForEntry, characterUrl } from '../../lib/meet'
import { CharacterInitial } from '../meet/CharacterPortrait'
import { entryTitle, localize, type DiscoverEntry, type DiscoverView } from '../../lib/guideContent'
import { openAreaDetail, type AreaPhotoOrigin } from '../../motion/areaDetailOpening'
import { closeCompactDetail, openCompactDetail } from '../../motion/compactDetailMotion'
import './DiscoverDetailDialog.css'

type Props = {
  entry: DiscoverEntry | null
  onClose: () => void
  trigger: RefObject<HTMLElement | null>
  photoOriginRef: RefObject<AreaPhotoOrigin | null>
} & (
  | { view: DiscoverView; onPlanNavigate: (to: string, focusId?: string) => void }
  | { view: 'plan'; onPlanNavigate?: never }
)

export function DiscoverDetailDialog({ entry, view, onClose, onPlanNavigate, trigger, photoOriginRef }: Props) {
  const [scope, animate] = useAnimate<HTMLDialogElement>()
  const [visibleEntry, setVisibleEntry] = useState(entry)
  const openedEntry = useRef<string | null>(null)
  const openedAt = useRef(0)
  const closing = useRef(false)
  const backdropDown = useRef<number | null>(null)
  const syncLockRef = useRef<(() => void) | null>(null)
  if (entry && entry !== visibleEntry) setVisibleEntry(entry)
  // The installed Framer hook snapshots the preference at mount. Subscribe so a
  // preference change while this persistent dialog is mounted also cancels motion.
  const reducedMotion = useMotionPreference()
  const text = useCopy()
  const { language } = useLanguage()
  // Retain the closing content until its exit has completed, without an empty frame.

  // Lock before measuring the opening destination, and retain the lock through exit.
  useLayoutEffect(() => {
    const dialog = scope.current
    if (!dialog) return
    const originalOverflow = document.body.style.overflow
    const originalPadding = document.body.style.paddingRight
    let locked = false
    const sync = () => {
      if (dialog.open && !locked) {
        const scrollbar = window.innerWidth - document.documentElement.clientWidth
        const padding = parseFloat(getComputedStyle(document.body).paddingRight) || 0
        document.body.style.overflow = 'hidden'
        document.body.style.paddingRight = `${padding + scrollbar}px`
        locked = true
      } else if (!dialog.open && locked) {
        document.body.style.overflow = originalOverflow
        document.body.style.paddingRight = originalPadding
        locked = false
      }
    }
    syncLockRef.current = sync
    const observer = new MutationObserver(sync)
    observer.observe(dialog, { attributes: true, attributeFilter: ['open'] })
    sync()
    return () => {
      observer.disconnect()
      syncLockRef.current = null
      if (locked) {
        document.body.style.overflow = originalOverflow
        document.body.style.paddingRight = originalPadding
      }
    }
  }, [scope])

  useLayoutEffect(() => {
    const dialog = scope.current
    if (!dialog) return
    let cancelled = false
    const controls: ReturnType<typeof animate>[] = []
    let stopOpening: (() => void) | undefined
    let stopClosing: (() => void) | undefined
    const restoreFocus = () => {
      if (trigger.current?.isConnected) trigger.current.focus({ preventScroll: true })
      else if (visibleEntry) document.getElementById(`guide-trigger-${visibleEntry.id}`)?.focus({ preventScroll: true })
    }
    if (entry) {
      const fresh = openedEntry.current !== entry.id
      if (fresh) {
        openedEntry.current = entry.id
        openedAt.current = performance.now()
        closing.current = false
        backdropDown.current = null
      }
      if (!dialog.open) dialog.showModal()
      syncLockRef.current?.()
      if (fresh) {
        dialog.querySelector<HTMLButtonElement>('.discover-dialog__close')?.focus({ preventScroll: true })
        dialog.querySelector('.discover-dialog__content')?.scrollTo(0, 0)
        dialog.querySelector('.discover-dialog__copy')?.scrollTo(0, 0)
      }
      if (reducedMotion || entry.areaStory || !fresh) {
        const panel = dialog.querySelector<HTMLElement>('.discover-dialog__panel')
        const backdrop = dialog.querySelector<HTMLElement>('.discover-dialog__backdrop')
        if (panel) { panel.style.opacity = '1'; panel.style.transform = 'none' }
        if (backdrop) backdrop.style.opacity = '1'
        if (entry.areaStory && fresh && !reducedMotion) stopOpening = openAreaDetail(dialog, photoOriginRef.current)
      } else {
        stopOpening = openCompactDetail(dialog, photoOriginRef.current)
      }
      photoOriginRef.current = null
    } else if (dialog.open) {
      openedEntry.current = null
      closing.current = true
      backdropDown.current = null
      if (reducedMotion) { dialog.close(); restoreFocus(); return }
      if (visibleEntry && !visibleEntry.areaStory) {
        stopClosing = closeCompactDetail(dialog, trigger.current?.closest<HTMLElement>('.discover-result') ?? trigger.current, () => { if (!cancelled) { dialog.close(); restoreFocus() } })
      } else {
        const close = async () => {
          controls.push(animate('.discover-dialog__backdrop', { opacity: 0 }, { duration: .16 }))
          const exit = animate('.discover-dialog__panel', { opacity: 0, x: 16 }, { duration: .16 })
          controls.push(exit)
          await exit
          if (!cancelled) { dialog.close(); restoreFocus() }
        }
        void close()
      }
    }
    return () => { cancelled = true; stopOpening?.(); stopClosing?.(); controls.forEach(control => control.stop()) }
  }, [entry, reducedMotion, animate, scope, trigger, photoOriginRef, visibleEntry, language])

  const media = visibleEntry ? presentationMedia(visibleEntry) : null
  const characters = visibleEntry && !visibleEntry.areaStory ? charactersForEntry(visibleEntry.id) : []
  const rich = visibleEntry?.rich
  const title = visibleEntry ? entryTitle(visibleEntry, language) : ''
  // Two depths: an area opens a 900 px reading surface with its photograph first, at most its native width
  // on a 2x screen (never stretched or cropped tall); compact details use a responsive desktop panel.
  const isArea = !!visibleEntry?.areaStory
  const nativeWidth = media ? Math.min(750, media.width / 2) : 0
  const compactPhotoWidth = media ? Math.min(760, media.width / 2) : 760
  const frame = media ? { '--ratio': `${media.width} / ${media.height}`, '--native': `${nativeWidth}px`, '--compact-photo-max': `${compactPhotoWidth}px` } as CSSProperties : undefined
  const photoSizes = isArea ? `(min-width: 768px) ${nativeWidth}px, calc(100vw - 40px)` : `(min-width: 1024px) ${compactPhotoWidth}px, (min-width: 768px) 620px, calc(100vw - 32px)`
  const rhythm = visibleEntry?.planRhythm ?? (visibleEntry?.areaId === 'nessebar' ? 'old-town' : visibleEntry?.areaId === 'sveti-vlas' ? 'sunset' : visibleEntry?.view === 'night' ? 'night' : 'beach')
  const requestClose = () => {
    if (!entry || closing.current) return
    closing.current = true
    backdropDown.current = null
    onClose()
  }
  const isBackdropPointer = (event: PointerEvent<HTMLDialogElement>) => {
    const dialog = event.currentTarget
    const panel = dialog.querySelector<HTMLElement>('.discover-dialog__panel')
    if (!panel || (event.target !== dialog && event.target !== dialog.querySelector('.discover-dialog__backdrop'))) return false
    const { left, right, top, bottom } = panel.getBoundingClientRect()
    return event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom
  }
  return (
    <dialog ref={scope} className="discover-dialog" data-presentation={visibleEntry?.areaStory ? 'drawer' : 'compact'} data-mood={visibleEntry?.view === 'night' ? 'night' : undefined} aria-labelledby="discover-dialog-title" data-no-translate
      onCancel={event => { event.preventDefault(); requestClose() }}
      onPointerDown={event => {
        backdropDown.current = !closing.current && performance.now() - openedAt.current >= 200 && isBackdropPointer(event) ? event.pointerId : null
      }}
      onPointerUp={event => {
        const startedOutside = backdropDown.current === event.pointerId
        backdropDown.current = null
        if (startedOutside && performance.now() - openedAt.current >= 200 && isBackdropPointer(event)) requestClose()
      }}
      onPointerCancel={() => { backdropDown.current = null }}
      onKeyDown={event => {
        if (event.key === 'Escape') { event.preventDefault(); requestClose(); return }
        if (event.key !== 'Tab') return
        const controls = [...event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex="0"]')]
        const first = controls[0]
        const last = controls[controls.length - 1]
        if (!first || !last) return
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
      }}>
      <div className="discover-dialog__backdrop" aria-hidden="true" />
      <section className="discover-dialog__panel">
        <div className="discover-dialog__bar">
          <span>{visibleEntry?.areaId ? text(`area.${visibleEntry.areaId}`) : text(visibleEntry?.planOnly ? 'plan.example' : 'discover.night')}</span>
          <button type="button" className="discover-dialog__close" onClick={requestClose}>
            <span className="discover-dialog__desktop-close">{text('discover.closeDetails')} <X size={20} aria-hidden="true" /></span>
            <span className="discover-dialog__return"><ArrowLeft size={20} aria-hidden="true" /><span className="discover-dialog__back-label">{text('nav.backTo')} </span>{view === 'plan' ? text('nav.plan') : text(`discover.${view}`)}</span>
          </button>
        </div>
        <div className="discover-dialog__content" style={frame}>
        {visibleEntry && media && <figure className="discover-dialog__media">
          <MediaSlot media={media} slotId={slotIdForEntry(visibleEntry)} sizes={photoSizes} />
        </figure>}
        <div className="discover-dialog__copy">
          <h2 id="discover-dialog-title" tabIndex={-1}>{title}</h2>
          {visibleEntry?.areaStory ? <AreaStoryDetails key={visibleEntry.id} story={visibleEntry.areaStory} active={!!entry} /> : visibleEntry && <>
            <p className="discover-dialog__lead">{localize(visibleEntry.summary, language)}</p>
            {rich && richKeys.map(key => <section key={key}>
              <h3>{text(`detail.${key}`)}</h3>
              <p>{localize(rich[key], language)}</p>
            </section>)}
            {characters.length > 0 && <div className="discover-dialog__meet">
              <span>{text('meet.talkTo')}</span>
              {characters.map(character => <Link key={character.id} to={characterUrl(character.id)}><CharacterInitial character={character} />{character.name[language]}</Link>)}
            </div>}
          </>}
        </div>
        </div>
        {visibleEntry && !visibleEntry.planOnly && <footer className="discover-dialog__footer">
            <SaveButton entry={visibleEntry} variant="dialog" />
            {view === 'plan' ? <Link className="sbb-pill-button sbb-pill-button--block discover-dialog__plan" to={detailUrl(visibleEntry)}>
              <span>{text('detail.inDiscover')}</span> <ArrowRight size={16} aria-hidden="true" />
            </Link> : <Link className="sbb-pill-button sbb-pill-button--block discover-dialog__plan" to={`/plan?rhythm=${rhythm}`} onClick={event => {
              if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                event.preventDefault(); onPlanNavigate(`/plan?rhythm=${rhythm}`, visibleEntry ? `guide-trigger-${visibleEntry.id}` : undefined)
              }
            }}><span>{text('discover.openPlan')}</span> <ArrowRight size={16} aria-hidden="true" /></Link>}
            <SavedLiveRegion />
        </footer>}
      </section>
    </dialog>
  )
}
