import type { MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import type { MeetCharacter } from '../../data/meetCharacters'
import { useLanguage } from '../../i18n/useLanguage'
import { characterUrl } from '../../lib/meet'
import { CharacterPortrait } from './CharacterPortrait'

type Props = {
  character: MeetCharacter
  /** Where the card is, so the same character can appear twice on one page with distinct ids. */
  context: string
  headingLevel: 2 | 3
  eager?: boolean
  onOpen?: (event: MouseEvent<HTMLAnchorElement>, character: MeetCharacter) => void
}

// One character: portrait (or tile), name, what they do and where you meet them. A link to the card.
export function CharacterCard({ character, context, headingLevel, eager, onOpen }: Props) {
  const { language } = useLanguage()
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  // Use the same gutters and column gaps as the portrait grid.
  const sizes = '(max-width: 760px) calc((100vw - 2 * clamp(20px, 4vw, 64px) - 14px) / 2), (max-width: 1100px) calc((92vw - 44px) / 3), min(calc((92vw - 66px) / 4), 304px)'
  return (
    <Link id={`meet-card-${context}-${character.id}`} className="meet-card" to={characterUrl(character.id)} aria-haspopup="dialog"
      onClick={onOpen ? event => onOpen(event, character) : undefined}>
      <CharacterPortrait character={character} sizes={sizes} eager={eager} />
      <span className="meet-card__text">
        <Heading>{character.name[language]}</Heading>
        <span className="meet-card__craft">{character.craft[language]}</span>
        <span className="meet-card__place">{character.place[language]}</span>
      </span>
    </Link>
  )
}
