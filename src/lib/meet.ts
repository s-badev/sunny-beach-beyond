import { generalQuestions, meetCharacters, type GeneralQuestion, type MeetCharacter } from '../data/meetCharacters'
import type { Language } from '../i18n/translations'
import { areaIds, discoverEntries, type AreaId, type DiscoverEntry } from './guideContent'

// "Meet Sunny Beach" helpers: lookups, the address grammar of /guess and the character's place in Discover.
//   /guess                      all twenty, by character
//   /guess?char=<id>            one character's card, open
//   /guess?area=<id>            filtered to an area
//   /guess?tab=all              "Ask everyone": the twelve general questions
//   /guess?tab=all&q=<id>       one general question, open (three characters side by side)

export type GuessTab = 'characters' | 'all'

const characterIndex = new Map(meetCharacters.map(character => [character.id, character]))
const questionIndex = new Map(generalQuestions.map(question => [question.id, question]))
const entryIndex = new Map(discoverEntries.map(entry => [entry.id, entry]))

// The data is hand-written, so fail loudly (like guideContent's recordById) if it drifts from the guide.
for (const character of meetCharacters) {
  if (!entryIndex.has(character.entryId)) throw new Error(`Character ${character.id} points at a missing guide record: ${character.entryId}`)
  if (character.questions.length !== 0 && character.questions.length !== 6) throw new Error(`Character ${character.id} needs zero or six questions`)
}
for (const question of generalQuestions) {
  for (const id of question.characterIds) if (!characterIndex.has(id)) throw new Error(`General question ${question.id} names a missing character: ${id}`)
}

export const findCharacter = (id: string | null): MeetCharacter | null => (id ? characterIndex.get(id) ?? null : null)
export const findGeneralQuestion = (id: string | null): GeneralQuestion | null => (id ? questionIndex.get(id) ?? null : null)
export const characterEntry = (character: MeetCharacter): DiscoverEntry => entryIndex.get(character.entryId)!
// A night record without an area (live music) would sit in Sunny Beach, as in Discover's groups.
export const characterAreaId = (character: MeetCharacter): AreaId => characterEntry(character).areaId ?? areaIds[0]
export const charactersForEntry = (entryId: string) => meetCharacters.filter(character => character.entryId === entryId)
export const charactersInArea = (area: AreaId | 'all') => (area === 'all' ? meetCharacters : meetCharacters.filter(character => characterAreaId(character) === area))

export const readGuessTab = (value: string | null): GuessTab => (value === 'all' ? 'all' : 'characters')
export const readGuessArea = (value: string | null): AreaId | 'all' => (areaIds.includes(value as AreaId) ? (value as AreaId) : 'all')

export const characterUrl = (id: string) => `/guess?char=${id}`

const honorifics = /^(Баба |Бай |Капитан |Granny |Bai |Captain )/
/** The letter on a portrait tile: the first letter of the name without its title. */
export const characterInitial = (character: MeetCharacter, language: Language) => character.name[language].replace(honorifics, '')[0]
