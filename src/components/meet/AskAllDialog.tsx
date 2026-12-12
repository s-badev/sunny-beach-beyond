import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import type { MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { getAnswer, getGeneralQuestionAnswers, type GuessDataset, type GuessQuestionRow } from '../../data/guessData'
import type { MeetCharacter } from '../../data/meetCharacters'
import { fill } from '../../i18n/fill'
import { useCopy } from '../../i18n/useCopy'
import { useLanguage } from '../../i18n/useLanguage'
import { characterSeeKey, characterUrl, findCharacter } from '../../lib/meet'
import { useModalDialog } from '../ui/useModalDialog'
import { CharacterInitial } from './CharacterPortrait'

type Props = {
  question: GuessQuestionRow
  data: GuessDataset
  isSlowLoading?: boolean
  onClose: () => void
  restoreFocus: () => HTMLElement | null | undefined
  onOpenCharacter: (event: MouseEvent<HTMLAnchorElement>, character: MeetCharacter) => void
}

// "Ask everyone": one general question, three characters stacked with their answers and tips.
export function AskAllDialog({ question, data, isSlowLoading, onClose, restoreFocus, onOpenCharacter }: Props) {
  const text = useCopy()
  const { language } = useLanguage()
  const [dialogRef, dialogProps] = useModalDialog(onClose, restoreFocus)
  const entries = getGeneralQuestionAnswers(question.id, data)
    .map(row => {
      const character = findCharacter(row.character_id)
      if (!character) return null
      return { character, answer: getAnswer(question.id, row.character_id, language, data) }
    })
    .filter((entry): entry is { character: MeetCharacter; answer: ReturnType<typeof getAnswer> } => entry !== null)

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
        <div className="meet-dialog__content" aria-busy={isSlowLoading || undefined}>
          <div className="meet-ask__head">
            <p className="meet-ask__kicker">{text('meet.allTitle')}</p>
            <h2 id="meet-dialog-title">{question[language]}</h2>
          </div>
          <div className="meet-ask__columns">
            {entries.map(({ character, answer }) => <div className="meet-column" key={character.id}>
              <div className="meet-column__head">
                <CharacterInitial character={character} labelled />
                <div><h3>{character.name[language]}</h3><small>{character.craft[language]}</small></div>
              </div>
              <div className="meet-answer" data-written={answer ? '' : undefined}>
                {answer ? <>
                  <p className="meet-answer__body">{answer.text}</p>
                  {answer.tip && <p className="meet-answer__tip"><strong>{text('meet.remember')}</strong> {answer.tip}</p>}
                </> : fill(text('meet.answerPlaceholder'), { n: character.name[language] })}
              </div>
              <Link className="meet-link" to={characterUrl(character.id)} onClick={event => onOpenCharacter(event, character)}>
                {text(characterSeeKey(character))} <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>)}
          </div>
        </div>
      </section>
    </dialog>
  )
}
