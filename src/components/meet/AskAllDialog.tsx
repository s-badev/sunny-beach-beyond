import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import type { MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import type { GeneralQuestion, MeetCharacter } from '../../data/meetCharacters'
import { fill } from '../../i18n/fill'
import { useCopy } from '../../i18n/useCopy'
import { useLanguage } from '../../i18n/useLanguage'
import { characterUrl, findCharacter } from '../../lib/meet'
import { useModalDialog } from '../ui/useModalDialog'
import { CharacterInitial } from './CharacterPortrait'

type Props = {
  question: GeneralQuestion
  onClose: () => void
  restoreFocus: () => HTMLElement | null | undefined
  onOpenCharacter: (event: MouseEvent<HTMLAnchorElement>, character: MeetCharacter) => void
}

// "Ask everyone": one general question, three characters side by side. Answers wait for approval.
export function AskAllDialog({ question, onClose, restoreFocus, onOpenCharacter }: Props) {
  const text = useCopy()
  const { language } = useLanguage()
  const [dialogRef, dialogProps] = useModalDialog(onClose, restoreFocus)
  const characters = question.characterIds.map(findCharacter).filter((character): character is MeetCharacter => !!character)
  return (
    <dialog ref={dialogRef} className="meet-dialog" aria-labelledby="meet-dialog-title" data-no-translate {...dialogProps}>
      <div className="meet-dialog__scrim" aria-hidden="true" onClick={onClose} />
      <section className="meet-dialog__panel">
        <div className="meet-dialog__bar">
          <span>{text('meet.tabAll')}</span>
          <button type="button" className="meet-dialog__close" data-autofocus onClick={onClose}>
            <span className="meet-dialog__desktop-close">{text('meet.close')} <X size={20} aria-hidden="true" /></span>
            <span className="meet-dialog__return"><ArrowLeft size={20} aria-hidden="true" />{text('nav.backTo')} {text('nav.guess')}</span>
          </button>
        </div>
        <div className="meet-dialog__content">
          <div className="meet-ask__head">
            <p className="meet-ask__kicker">{text('meet.allTitle')}</p>
            <h2 id="meet-dialog-title">{question.text[language]}</h2>
          </div>
          <div className="meet-ask__columns">
            {characters.map(character => <div className="meet-column" key={character.id}>
              <div className="meet-column__head">
                <CharacterInitial character={character} />
                <div><h3>{character.name[language]}</h3><small>{character.craft[language]}</small></div>
              </div>
              <div className="meet-answer">{fill(text('meet.answerPlaceholder'), { n: character.name[language] })}</div>
              <Link className="meet-link" to={characterUrl(character.id)} onClick={event => onOpenCharacter(event, character)}>
                {text('meet.seeCharacter')} <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>)}
          </div>
        </div>
      </section>
    </dialog>
  )
}
