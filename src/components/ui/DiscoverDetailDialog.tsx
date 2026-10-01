import { useAnimate } from 'framer-motion'
import { ArrowLeft, ArrowRight, Compass, X } from 'lucide-react'
import { useEffect, useState, useSyncExternalStore, type RefObject } from 'react'
import { Link } from 'react-router-dom'
import { mediaForEntry } from '../../data/discoverMedia'
import { useCopy } from '../../i18n/useCopy'
import { useLanguage } from '../../i18n/useLanguage'
import { entryTitle, localize, type DiscoverEntry, type DiscoverView } from '../../lib/guideContent'
import './DiscoverDetailDialog.css'

type Props = { entry: DiscoverEntry | null; view: DiscoverView; onClose: () => void; onPlanNavigate: (to: string, focusId?: string) => void; trigger: RefObject<HTMLElement | null> }

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'
function subscribeToMotionPreference(update: () => void) {
  const query = window.matchMedia(reducedMotionQuery)
  query.addEventListener('change', update)
  return () => query.removeEventListener('change', update)
}
const readMotionPreference = () => window.matchMedia(reducedMotionQuery).matches

export function DiscoverDetailDialog({ entry, view, onClose, onPlanNavigate, trigger }: Props) {
  const [scope, animate] = useAnimate<HTMLDialogElement>()
  const [visibleEntry, setVisibleEntry] = useState(entry)
  if (entry && entry !== visibleEntry) setVisibleEntry(entry)
  // The installed Framer hook snapshots the preference at mount. Subscribe so a
  // preference change while this persistent dialog is mounted also cancels motion.
  const reducedMotion = useSyncExternalStore(subscribeToMotionPreference, readMotionPreference, () => true)
  const text = useCopy()
  const { language } = useLanguage()
  // Retain the closing content until its exit has completed, without an empty frame.

  useEffect(() => {
    const dialog = scope.current
    if (!dialog) return
    let cancelled = false
    const controls: ReturnType<typeof animate>[] = []
    const restoreFocus = () => {
      if (trigger.current?.isConnected) trigger.current.focus({ preventScroll: true })
      else if (visibleEntry) document.getElementById(`guide-trigger-${visibleEntry.id}`)?.focus({ preventScroll: true })
    }
    if (entry) {
      if (!dialog.open) dialog.showModal()
      dialog.querySelector<HTMLButtonElement>('.discover-dialog__close')?.focus({ preventScroll: true })
      const desktop = window.matchMedia('(min-width: 1024px)').matches
      if (reducedMotion) {
        const panel = dialog.querySelector<HTMLElement>('.discover-dialog__panel')
        const backdrop = dialog.querySelector<HTMLElement>('.discover-dialog__backdrop')
        if (panel) { panel.style.opacity = '1'; panel.style.transform = 'none' }
        if (backdrop) backdrop.style.opacity = '1'
      } else {
        controls.push(animate('.discover-dialog__backdrop', { opacity: [0, 1] }, { duration: .16 }))
        controls.push(animate('.discover-dialog__panel', {
          opacity: [0, 1], x: [desktop ? 32 : 0, 0], y: [desktop ? 0 : 12, 0],
        }, { duration: desktop ? .24 : .2, ease: [.22, 1, .36, 1] }))
      }
      dialog.querySelector('.discover-dialog__panel')?.scrollTo(0, 0)
    } else if (dialog.open) {
      if (reducedMotion) { dialog.close(); restoreFocus(); return }
      const close = async () => {
        controls.push(animate('.discover-dialog__backdrop', { opacity: 0 }, { duration: .16 }))
        const exit = animate('.discover-dialog__panel', { opacity: 0, x: 16 }, { duration: .16 })
        controls.push(exit)
        await exit
        if (!cancelled) { dialog.close(); restoreFocus() }
      }
      void close()
    }
    return () => { cancelled = true; controls.forEach(control => control.stop()) }
  }, [entry, reducedMotion, animate, scope, trigger, visibleEntry])

  // Lock the page for the modal's entire lifetime, including its exit animation.
  useEffect(() => {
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
    const observer = new MutationObserver(sync)
    observer.observe(dialog, { attributes: true, attributeFilter: ['open'] })
    sync()
    return () => {
      observer.disconnect()
      if (locked) {
        document.body.style.overflow = originalOverflow
        document.body.style.paddingRight = originalPadding
      }
    }
  }, [scope])

  const media = visibleEntry ? mediaForEntry(visibleEntry) : null
  const title = visibleEntry ? entryTitle(visibleEntry, language) : ''
  const rhythm = visibleEntry?.planRhythm ?? (visibleEntry?.areaId === 'nessebar' ? 'old-town' : visibleEntry?.areaId === 'sveti-vlas' ? 'sunset' : visibleEntry?.view === 'night' ? 'night' : 'beach')
  return (
    <dialog ref={scope} className="discover-dialog" aria-labelledby="discover-dialog-title" data-no-translate
      onCancel={event => { event.preventDefault(); onClose() }}
      onKeyDown={event => {
        if (event.key === 'Escape') { event.preventDefault(); onClose(); return }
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
          <span>{visibleEntry?.areaId ? text(`area.${visibleEntry.areaId}`) : text('discover.night')}</span>
          <button type="button" className="discover-dialog__close" onClick={onClose}>
            <span className="discover-dialog__desktop-close">{text('discover.closeDetails')} <X size={20} aria-hidden="true" /></span>
            <span className="discover-dialog__return"><ArrowLeft size={20} aria-hidden="true" /><span className="discover-sr-only">{text('nav.backTo')} </span>{text(`discover.${view}`)}</span>
          </button>
        </div>
        {media ? <figure className="discover-dialog__media">
          <img src={media.small} srcSet={`${media.small} ${media.smallWidth}w, ${media.large} ${media.width}w`}
            sizes="(min-width: 1024px) 620px, 100vw" width={media.width} height={media.height} alt={text(media.altKey)} />
          <figcaption>
            <span>{text(media.captionKey)}</span>
            {media.credit && <span className="discover-dialog__credit">{media.credit.author} · <a href={media.credit.sourceUrl}>{media.credit.title}</a> · <a href={media.credit.licenseUrl}>{media.credit.license}</a></span>}
          </figcaption>
        </figure> : <div className="discover-dialog__symbol" aria-hidden="true"><Compass size={56} strokeWidth={1} /></div>}
        <div className="discover-dialog__copy">
          <h2 id="discover-dialog-title">{title}</h2>
          {visibleEntry && <>
            <p className="discover-dialog__lead">{localize(visibleEntry.summary, language)}</p>
            <p>{localize(visibleEntry.detail, language)}</p>
            {visibleEntry.areaStory?.fact && <p className="discover-dialog__fact">{localize(visibleEntry.areaStory.fact, language)}</p>}
            {visibleEntry.areaStory && <>
              <h3>{text('discover.activities')}</h3>
              <ul>{visibleEntry.areaStory.activities.map(activity => <li key={activity.en}>{localize(activity, language)}</li>)}</ul>
              <p><strong>{text('discover.goodFor')}:</strong> {localize(visibleEntry.areaStory.forWhom, language)}</p>
            </>}
            <Link className="discover-dialog__plan" to={`/plan?rhythm=${rhythm}`} onClick={event => {
              if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                event.preventDefault(); onPlanNavigate(`/plan?rhythm=${rhythm}`, visibleEntry ? `guide-trigger-${visibleEntry.id}` : undefined)
              }
            }}>{text('discover.openPlan')} <ArrowRight size={18} aria-hidden="true" /></Link>
          </>}
        </div>
      </section>
    </dialog>
  )
}
