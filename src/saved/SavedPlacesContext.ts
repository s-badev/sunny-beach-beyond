import { createContext } from 'react'

export type SavedPlacesContextValue = {
  /** Saved record ids, newest first. */
  ids: readonly string[]
  isSaved: (id: string) => boolean
  toggleSaved: (id: string) => void
  removeSaved: (id: string) => void
  clearSaved: () => void
  /** The latest status message, for the live regions. Empty when there is nothing to announce. */
  notice: string
}

export const SavedPlacesContext = createContext<SavedPlacesContextValue | null>(null)
