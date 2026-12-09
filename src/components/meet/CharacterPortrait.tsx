import { portraitFor, type MeetCharacter } from '../../data/meetCharacters'
import { useCopy } from '../../i18n/useCopy'
import { useLanguage } from '../../i18n/useLanguage'
import { characterInitial } from '../../lib/meet'

// The portrait when a file exists (src/assets/characters/<id>.webp); until then a tile with the first letter.
export function CharacterPortrait({ character }: { character: MeetCharacter }) {
  const { language } = useLanguage()
  const text = useCopy()
  const portrait = portraitFor(character)
  return (
    <span className="meet-portrait" data-portrait={portrait ? 'image' : 'tile'} aria-hidden="true">
      {portrait
        ? <img src={portrait} alt="" width={480} height={600} loading="lazy" decoding="async" />
        : <><span className="meet-portrait__initial">{characterInitial(character, language)}</span><small>{text('meet.portraitSoon')}</small></>}
    </span>
  )
}

// A small round initial, for rows and columns where a whole portrait would be too much.
export function CharacterInitial({ character }: { character: MeetCharacter }) {
  const { language } = useLanguage()
  return <i className="meet-initial" aria-hidden="true">{characterInitial(character, language)}</i>
}
