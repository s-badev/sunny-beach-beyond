import type { MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import type { MeetCharacter } from '../../data/meetCharacters'
import { useCopy } from '../../i18n/useCopy'
import { useLanguage } from '../../i18n/useLanguage'
import { characterToneKey, characterUrl } from '../../lib/meet'
import { CharacterPortrait } from './CharacterPortrait'

type Props = {
  character: MeetCharacter
  /** Where the card is, so the same character can appear twice on one page with distinct ids. */
  context: string
  headingLevel: 2 | 3
  onOpen?: (event: MouseEvent<HTMLAnchorElement>, character: MeetCharacter) => void
}

// One character: portrait (or tile), tone, name, what they do and where you meet them. A link to the card.
export function CharacterCard({ character, context, headingLevel, onOpen }: Props) {
  const text = useCopy()
  const { language } = useLanguage()
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  return (
    <Link id={`meet-card-${context}-${character.id}`} className="meet-card" to={characterUrl(character.id)} aria-haspopup="dialog"
      onClick={onOpen ? event => onOpen(event, character) : undefined}>
      <span className="meet-card__tone">{text(characterToneKey(character))}</span>
      <CharacterPortrait character={character} />
      <span className="meet-card__text">
        <Heading>{character.name[language]}</Heading>
        <span className="meet-card__craft">{character.craft[language]}</span>
        <span className="meet-card__place">{character.place[language]}</span>
      </span>
    </Link>
  )
}
