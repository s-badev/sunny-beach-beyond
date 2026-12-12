import { useState } from 'react'
import { portraitFor, type MeetCharacter } from '../../data/meetCharacters'
import { fill } from '../../i18n/fill'
import { useCopy } from '../../i18n/useCopy'
import { useLanguage } from '../../i18n/useLanguage'
import { characterInitial } from '../../lib/meet'
import './portrait.css'

function usePortrait(character: MeetCharacter) {
  const { language } = useLanguage()
  const text = useCopy()
  const [failedSrc, setFailedSrc] = useState<string>()
  const image = portraitFor(character)
  const portrait = image?.src === failedSrc ? null : image
  const alt = fill(text('meet.portraitAlt'), { name: character.name[language], craft: character.craft[language] })
  return { portrait, alt, language, markFailed: () => setFailedSrc(image?.src) }
}

type PortraitProps = { character: MeetCharacter; sizes: string; eager?: boolean }

export function CharacterPortrait({ character, sizes, eager = false }: PortraitProps) {
  const { portrait, alt, language, markFailed } = usePortrait(character)
  const text = useCopy()
  return (
    <span className="meet-portrait" data-portrait={portrait ? 'image' : 'tile'} aria-hidden={portrait ? undefined : true}>
      {portrait
        ? <img {...portrait} sizes={portrait.srcSet ? sizes : undefined} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={markFailed} />
        : <><span className="meet-portrait__initial">{characterInitial(character, language)}</span><small>{text('meet.portraitSoon')}</small></>}
    </span>
  )
}

// Where the face is in each 4:5 portrait [x, y as fractions], for the round avatar. Default: centre, 31% down.
const faces: Record<string, readonly [number, number]> = {
  mariana: [.5, .35], krasi: [.55, .32], iveta: [.49, .33], ruska: [.5, .25], mitko: [.48, .35],
}

// A small round face (or initial), for rows and columns where a whole portrait would be too much.
// Decorative when the neighboring text already identifies the character.
export function CharacterInitial({ character, labelled = false }: { character: MeetCharacter; labelled?: boolean }) {
  const { portrait, alt, language, markFailed } = usePortrait(character)
  const [x, y] = faces[character.id] ?? [.5, .31]
  return (
    <i className={portrait ? 'meet-initial meet-face' : 'meet-initial'} aria-hidden={!labelled || !portrait ? true : undefined}>
      {portrait ? <img {...portrait} sizes={portrait.srcSet ? "80px" : undefined} alt={labelled ? alt : ""} onError={markFailed} loading="lazy" decoding="async" style={{ left: `${50 - 220 * x}%`, top: `${50 - 275 * y}%` }} /> : characterInitial(character, language)}
    </i>
  )
}
