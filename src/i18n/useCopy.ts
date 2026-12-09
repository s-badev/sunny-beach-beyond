import { useCallback } from 'react'
import { useLanguage } from './useLanguage'
import { copy, type CopyKey } from './copy'

export function useCopy() {
  const { language } = useLanguage()
  return useCallback((key: CopyKey) => copy[language][key], [language])
}
