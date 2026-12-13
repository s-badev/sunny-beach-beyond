import { ArrowRight, Bookmark, Save, Trash, X } from 'lucide-react'
import { useLayoutEffect, useRef, useState, type MouseEvent, type RefObject } from 'react'
import { Link } from 'react-router-dom'
import { presentationMedia } from '../ui/discoverPresentation'
import { useModalDialog } from '../ui/useModalDialog'
import { fill } from '../../i18n/fill'
import { useCopy } from '../../i18n/useCopy'
import { useLanguage } from '../../i18n/useLanguage'
import { entryTitle, type DiscoverEntry } from '../../lib/guideContent'
import { SavedLiveRegion } from '../../saved/SavedLiveRegion'
import { detailUrl, findEntry } from '../../saved/savedPlaces'
import { useSavedPlaces } from '../../saved/useSavedPlaces'
import { IllustrationMarker } from '../ui/IllustrationMarker'
import './SavedPanel.css'

type Props = { onClose: () => void; returnFocusTo: RefObject<HTMLElement | null> }

const isPlainClick = (event: MouseEvent) => event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey

// "Saved places": a modal panel from the right, opened from the header on any page. The component is
// mounted only while open (see useModalDialog).
export function SavedPanel({ onClose, returnFocusTo }: Props) {
  const text = useCopy()
  const { language } = useLanguage()
  const { ids, removeSaved, clearSaved } = useSavedPlaces()
  const [confirming, setConfirming] = useState(false)
  const leaving = useRef(false)
  const [dialogRef, dialogProps] = useModalDialog(onClose, () => leaving.current ? null : returnFocusTo.current)
  const clearRef = useRef<HTMLButtonElement>(null)
  const confirmRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  // Where focus goes after the control that held it disappears.
  const nextFocus = useRef<{ kind: 'confirm' | 'clear' | 'close' } | { kind: 'item'; index: number } | null>(null)

  const entries = ids.map(findEntry).filter((entry): entry is DiscoverEntry => !!entry)

  useLayoutEffect(() => {
    const target = nextFocus.current
    if (!target) return
    nextFocus.current = null
    const close = dialogRef.current?.querySelector<HTMLElement>('[data-autofocus]')
    if (target.kind === 'confirm') confirmRef.current?.focus()
    else if (target.kind === 'clear') (clearRef.current ?? close)?.focus()
    else if (target.kind === 'item') {
      const buttons = listRef.current?.querySelectorAll<HTMLElement>('.saved-panel__remove')
      ;(buttons?.[Math.min(target.index, (buttons?.length ?? 1) - 1)] ?? close)?.focus()
    } else close?.focus()
  }, [confirming, ids, dialogRef])

  const leave = (event: MouseEvent) => {
    if (!isPlainClick(event)) return
    leaving.current = true
    onClose()
  }

  const count = entries.length
  // The list can empty from another tab while the confirmation is showing.
  const confirm = confirming && count > 0
  return (
    <dialog ref={dialogRef} className="saved-panel" aria-labelledby="saved-panel-title" data-no-translate {...dialogProps}>
      <div className="saved-panel__scrim" aria-hidden="true" onClick={onClose} />
      <section className="saved-panel__sheet">
        <header className="saved-panel__head">
          <div>
            <p>{text('saved.panelKicker')}</p>
            <h2 id="saved-panel-title">{text('saved.panelTitle')}</h2>
          </div>
          <button type="button" className="saved-panel__close" data-autofocus aria-label={text('saved.close')} onClick={onClose}><X size={22} aria-hidden="true" /></button>
        </header>
        {count > 0 && <div className="saved-panel__tools">
          <b>{fill(text('saved.count'), { n: count })}</b>
          {confirm ? <span>
            <button ref={confirmRef} type="button" className="saved-panel__btn saved-panel__btn--warn" onClick={() => { nextFocus.current = { kind: 'close' }; setConfirming(false); clearSaved() }}>
              <Trash size={15} aria-hidden="true" />{fill(text('saved.clearYes'), { n: count })}
            </button>
            <button type="button" className="saved-panel__btn" onClick={() => { nextFocus.current = { kind: 'clear' }; setConfirming(false) }}>{text('saved.clearNo')}</button>
          </span> : <button ref={clearRef} type="button" className="saved-panel__btn" onClick={() => { nextFocus.current = { kind: 'confirm' }; setConfirming(true) }}>
            <Trash size={15} aria-hidden="true" />{text('saved.clear')}
          </button>}
        </div>}
        <div className="saved-panel__body">
          {count === 0 ? <div className="saved-panel__empty">
            <span className="saved-panel__empty-mark"><Bookmark size={28} aria-hidden="true" /></span>
            <h3>{text('saved.emptyTitle')}</h3>
            <p>{text('saved.emptyBody')}</p>
            <Link className="saved-panel__empty-action" to="/discover?view=beaches" onClick={leave}>{text('saved.emptyAction')} <ArrowRight size={18} aria-hidden="true" /></Link>
          </div> : <ul ref={listRef}>
            {entries.map((entry, index) => {
              const title = entryTitle(entry, language)
              const media = presentationMedia(entry)
              return <li key={entry.id}>
                <span className="saved-panel__thumb">{media && <img src={media.small} width={media.width} height={media.height} alt="" loading="lazy" />}{media && <IllustrationMarker kind={media.kind} />}</span>
                <div>
                  <h3>{title}</h3>
                  <p className="saved-panel__meta">{entry.areaId && <>{text(`area.${entry.areaId}`)} · </>}{text(entry.view === 'night' ? 'discover.eveningView' : `discover.${entry.view}`)}</p>
                  <Link className="sbb-pill-button saved-panel__open" to={detailUrl(entry)} aria-label={`${text('saved.open')}: ${title}`} onClick={leave}>{text('saved.open')} <ArrowRight size={16} aria-hidden="true" /></Link>
                </div>
                <button type="button" className="saved-panel__remove" aria-label={fill(text('saved.removeAria'), { n: title })}
                  onClick={() => { nextFocus.current = { kind: 'item', index }; removeSaved(entry.id) }}><X size={18} aria-hidden="true" /></button>
              </li>
            })}
          </ul>}
        </div>
        <p className="saved-panel__note"><Save size={16} aria-hidden="true" /><span>{text('saved.note')}</span></p>
        <SavedLiveRegion />
      </section>
    </dialog>
  )
}
