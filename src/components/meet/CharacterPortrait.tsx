import { portraitFor, type MeetCharacter } from '../../data/meetCharacters'
import { fill } from '../../i18n/fill'
import { useCopy } from '../../i18n/useCopy'
import { useLanguage } from '../../i18n/useLanguage'
import { characterInitial } from '../../lib/meet'
import './portrait.css'

// The portrait when a file exists (src/assets/characters/<id>.webp); until then a tile with the first letter.
export function CharacterPortrait({ character }: { character: MeetCharacter }) {
  const { language } = useLanguage()
  const text = useCopy()
  const portrait = portraitFor(character)
  return (
    <span className="meet-portrait" data-portrait={portrait ? 'image' : 'tile'} aria-hidden={portrait ? undefined : true}>
      {portrait
        ? <img src={portrait} alt={fill(text('meet.portraitAlt'), { name: character.name[language], craft: character.craft[language] })} width={800} height={1000} loading="lazy" decoding="async" />
        : <><span className="meet-portrait__initial">{characterInitial(character, language)}</span><small>{text('meet.portraitSoon')}</small></>}
    </span>
  )
}

// Where the face is in each 4:5 portrait [x, y as fractions], for the round avatar. Default: centre, 31% down.
const faces: Record<string, readonly [number, number]> = {
  mariana: [.5, .35], krasi: [.55, .32], iveta: [.49, .33], ruska: [.5, .25], mitko: [.48, .35],
}

// A small round face (or initial), for rows and columns where a whole portrait would be too much.
// Decorative: the name is next to it.
export function CharacterInitial({ character }: { character: MeetCharacter }) {
  const { language } = useLanguage()
  const portrait = portraitFor(character)
  const [x, y] = faces[character.id] ?? [.5, .31]
  return (
    <i className={portrait ? 'meet-initial meet-face' : 'meet-initial'} aria-hidden="true">
      {portrait ? <img src={portrait} alt="" width={800} height={1000} loading="lazy" decoding="async" style={{ left: `${50 - 220 * x}%`, top: `${50 - 275 * y}%` }} /> : characterInitial(character, language)}
    </i>
  )
}
