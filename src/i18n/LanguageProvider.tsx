import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { LanguageContext } from './LanguageContext'
import { LANGUAGE_STORAGE_KEY, type Language } from './translations'

function storedLanguage(): Language {
  if (typeof window === 'undefined') return 'en'
  try { return window.localStorage.getItem(LANGUAGE_STORAGE_KEY) === 'bg' ? 'bg' : 'en' }
  catch { return 'en' }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(storedLanguage)
  const setLanguage = useCallback((nextLanguage: Language) => {
    setLanguageState(nextLanguage)
    try { window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage) }
    catch { /* The in-memory language selection still works when storage is denied. */ }
  }, [])

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const value = useMemo(() => ({ language, setLanguage }), [language, setLanguage])
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
