import { Bookmark, BookmarkCheck } from 'lucide-react'
import { useState } from 'react'
import { fill } from '../i18n/fill'
import { useCopy } from '../i18n/useCopy'
import { useLanguage } from '../i18n/useLanguage'
import { entryTitle, type DiscoverEntry } from '../lib/guideContent'
import { isSavable } from './savedPlaces'
import { useSavedPlaces } from './useSavedPlaces'
import './SaveButton.css'

type Props = { entry: DiscoverEntry; variant: 'row' | 'dialog' }

// The shared save control follows isSavable for rows and dialogs.
export function SaveButton({ entry, variant }: Props) {
  const { isSaved, toggleSaved } = useSavedPlaces()
  const text = useCopy()
  const { language } = useLanguage()
  const [popped, setPopped] = useState(false)
  if (!isSavable(entry)) return null
  const saved = isSaved(entry.id)
  const title = entryTitle(entry, language)
  const Icon = saved ? BookmarkCheck : Bookmark
  return (
    <button type="button" className={`sbb-pill-button sbb-pill-button--outline save-button save-button--${variant}`} aria-pressed={saved} data-popped={popped || undefined}
      aria-label={fill(text(saved ? 'saved.unsaveAria' : 'saved.saveAria'), { n: title })}
      onAnimationEnd={() => setPopped(false)}
      onClick={() => { setPopped(!saved); toggleSaved(entry.id) }}>
      <Icon size={16} aria-hidden="true" />
      <span>{text(saved ? 'saved.saved' : 'saved.save')}</span>
    </button>
  )
}
