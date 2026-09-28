export type Language = 'en' | 'bg'

export const LANGUAGE_STORAGE_KEY = 'sunny-beach-language'

// The remaining legacy translator serves source place names in saved stops.
// All visible guide copy uses explicit keys in copy.ts or guideContent.ts.
const savedStopNames: Record<string, string> = {
  'Central Sunny Beach': 'Централен плаж, Слънчев бряг',
  'North Beach': 'Северен плаж',
  'South Beach': 'Южен плаж',
  'Old Nessebar': 'Старият Несебър',
  'Nessebar Old Town Pier': 'Пристанът на стария Несебър',
  'Marina Dinevi': 'Марина Диневи',
  'Elenite Bay': 'Залив Елените',
}

export function translatePhrase(value: string, language: Language): string {
  return language === 'bg' ? savedStopNames[value] ?? value : value
}
