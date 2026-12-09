import { Check } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { fill } from '../i18n/fill'
import { useCopy } from '../i18n/useCopy'
import { useLanguage } from '../i18n/useLanguage'
import { entryTitle } from '../lib/guideContent'
import { SavedLiveRegion } from './SavedLiveRegion'
import { SavedPlacesContext } from './SavedPlacesContext'
import { findEntry, isSavableId, readSavedIds, SAVED_PLACES_KEY, writeSavedIds } from './savedPlaces'
import './saved.css'

const NOTICE_MS = 2600

// The toast lives in the top layer (Popover API) so it stays above an open modal dialog; it is keyed by its
// message so each notice is shown again on top of whatever opened since. Without popover support it is a
// fixed element, which is still visible.
function showInTopLayer(element: HTMLElement | null) {
  if (!element || typeof element.showPopover !== 'function') return
  try { element.showPopover() } catch { /* already shown */ }
}

export function SavedPlacesProvider({ children }: { children: ReactNode }) {
  const { language } = useLanguage()
  const text = useCopy()
  // If storage is denied, the list simply lives in this state for the session.
  const [ids, setIds] = useState<readonly string[]>(() => readSavedIds() ?? [])
  const idsRef = useRef(ids)
  const [notice, setNotice] = useState('')
  const noticeTimer = useRef<number | undefined>(undefined)

  const commit = useCallback((next: readonly string[]) => {
    idsRef.current = next
    setIds(next)
    writeSavedIds(next)
  }, [])

  const announce = useCallback((message: string) => {
    window.clearTimeout(noticeTimer.current)
    setNotice(message)
    noticeTimer.current = window.setTimeout(() => setNotice(''), NOTICE_MS)
  }, [])

  useEffect(() => () => window.clearTimeout(noticeTimer.current), [])

  // Another tab changed the list.
  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key !== SAVED_PLACES_KEY && event.key !== null) return
      const next = readSavedIds()
      if (!next) return
      idsRef.current = next
      setIds(next)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const titleOf = useCallback((id: string) => {
    const entry = findEntry(id)
    return entry ? entryTitle(entry, language) : id
  }, [language])

  const toggleSaved = useCallback((id: string) => {
    if (!isSavableId(id)) return
    if (idsRef.current.includes(id)) {
      commit(idsRef.current.filter(saved => saved !== id))
      announce(fill(text('saved.toastRemoved'), { n: titleOf(id) }))
    } else {
      commit([id, ...idsRef.current])
      announce(fill(text('saved.toastSaved'), { n: titleOf(id) }))
    }
  }, [announce, commit, text, titleOf])

  const removeSaved = useCallback((id: string) => {
    if (!idsRef.current.includes(id)) return
    commit(idsRef.current.filter(saved => saved !== id))
    announce(fill(text('saved.toastRemoved'), { n: titleOf(id) }))
  }, [announce, commit, text, titleOf])

  const clearSaved = useCallback(() => {
    if (!idsRef.current.length) return
    commit([])
    announce(text('saved.toastCleared'))
  }, [announce, commit, text])

  const value = useMemo(() => ({
    ids, isSaved: (id: string) => ids.includes(id), toggleSaved, removeSaved, clearSaved, notice,
  }), [ids, toggleSaved, removeSaved, clearSaved, notice])

  return (
    <SavedPlacesContext.Provider value={value}>
      {children}
      <SavedLiveRegion />
      {notice && <div key={notice} ref={showInTopLayer} className="saved-toast" popover="manual" aria-hidden="true" data-no-translate>
        <Check size={16} aria-hidden="true" /><span>{notice}</span>
      </div>}
    </SavedPlacesContext.Provider>
  )
}
