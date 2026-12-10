import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAnswer, getCharacterQuestions, type GuessDataset } from '../../data/guessData'
import type { MeetCharacter } from '../../data/meetCharacters'
import { fill } from '../../i18n/fill'
import { useCopy } from '../../i18n/useCopy'
import { useLanguage } from '../../i18n/useLanguage'
import { entryTitle } from '../../lib/guideContent'
import { characterEntry, characterToneKey, characterWhereKey } from '../../lib/meet'
import { SavedLiveRegion } from '../../saved/SavedLiveRegion'
import { detailUrl } from '../../saved/savedPlaces'
import { SaveButton } from '../../saved/SaveButton'
import { useModalDialog } from '../ui/useModalDialog'
import { CharacterPortrait } from './CharacterPortrait'

type Props = {
  character: MeetCharacter
  data: GuessDataset
  isSlowLoading?: boolean
  onClose: () => void
  restoreFocus: () => HTMLElement | null | undefined
}

// Six questions per character; picking one shows its answer + optional "Remember:" tip
// and "Other questions" returns to the list.
function CharacterQuestions({ character, data, isSlowLoading }: { character: MeetCharacter; data: GuessDataset; isSlowLoading?: boolean }) {
  const text = useCopy()
  const { language } = useLanguage()
  const [selected, setSelected] = useState<number | null>(null)
  const lastAsked = useRef(0)
  const answerHeading = useRef<HTMLHeadingElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const moveFocus = useRef(false)
  const name = character.name[language]
  const questions = getCharacterQuestions(character.id, data)

  // The control that held focus is replaced by the other view, so focus follows to its counterpart.
  useLayoutEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    if (selected === null) list.current?.querySelectorAll<HTMLElement>('button')[lastAsked.current]?.focus()
    else answerHeading.current?.focus()
  }, [selected])

  if (questions.length === 0) return null

  if (selected === null) {
    return <>
      <h3 className="meet-dialog__label">{fill(text('meet.ask'), { n: name })} · {text('meet.sixQuestions')}</h3>
      <ul ref={list} className="meet-questions">
        {questions.map((question, index) => <li key={question.id}>
          <button type="button" className="meet-question" onClick={() => { lastAsked.current = index; moveFocus.current = true; setSelected(index) }}>
            <span>{question[language]}</span><ArrowRight size={16} aria-hidden="true" />
          </button>
        </li>)}
      </ul>
    </>
  }

  const activeQuestion = questions[selected]
  if (!activeQuestion) return null
  const answer = getAnswer(activeQuestion.id, character.id, language, data)
  return <>
    <h3 className="meet-dialog__label">{name}</h3>
    <h4 ref={answerHeading} tabIndex={-1} className="meet-answer__question">{activeQuestion[language]}</h4>
    <div className="meet-answer" data-written={answer ? '' : undefined} aria-busy={isSlowLoading || undefined}>
      {answer ? <>
        <p className="meet-answer__body">{answer.text}</p>
        {answer.tip && <p className="meet-answer__tip"><strong>{text('meet.remember')}</strong> {answer.tip}</p>}
      </> : fill(text('meet.answerPlaceholder'), { n: name })}
    </div>
    <button type="button" className="meet-link" onClick={() => { moveFocus.current = true; setSelected(null) }}>
      <ArrowLeft size={16} aria-hidden="true" />{text('meet.otherQuestions')}
    </button>
  </>
}

export function CharacterDialog({ character, data, isSlowLoading, onClose, restoreFocus }: Props) {
  const text = useCopy()
  const { language } = useLanguage()
  const [dialogRef, dialogProps] = useModalDialog(onClose, restoreFocus)
  const entry = characterEntry(character)
  const placeUrl = detailUrl(entry)
  return (
    <dialog ref={dialogRef} className="meet-dialog" aria-labelledby="meet-dialog-title" data-no-translate {...dialogProps}>
      <div className="meet-dialog__scrim" aria-hidden="true" onClick={onClose} />
      <section className="meet-dialog__panel">
        <div className="meet-dialog__bar">
          <span>{character.place[language]}</span>
          <button type="button" className="meet-dialog__close" data-autofocus onClick={onClose}>
            <span className="meet-dialog__desktop-close">{text('meet.close')} <X size={20} aria-hidden="true" /></span>
            <span className="meet-dialog__return"><ArrowLeft size={20} aria-hidden="true" />{text('nav.backTo')} {text('nav.guess')}</span>
          </button>
        </div>
        <div className="meet-dialog__content">
          <div className="meet-dialog__copy">
            <div className="meet-character">
              <CharacterPortrait character={character} />
              <div>
                <p className="meet-character__kicker">{character.craft[language]} · {character.age} {text('meet.ageUnit')}</p>
                <h2 id="meet-dialog-title">{character.name[language]}</h2>
                <span className="meet-tone">{text(characterToneKey(character))}</span>
              </div>
            </div>
            <h3 className="meet-dialog__label">{text(characterWhereKey(character))}</h3>
            <p className="meet-where">{character.place[language]} · <Link className="meet-link" to={placeUrl}>{entryTitle(entry, language)} <ArrowRight size={14} aria-hidden="true" /></Link></p>
            <h3 className="meet-dialog__label">{text('meet.truth')}</h3>
            <p className="meet-truth">{character.truth[language]}</p>
            <CharacterQuestions key={character.id} character={character} data={data} isSlowLoading={isSlowLoading} />
          </div>
        </div>
        <footer className="meet-dialog__footer">
          <SaveButton entry={entry} variant="dialog" />
          <Link className="meet-dialog__primary" to={placeUrl}>{text('meet.seePlace')} <ArrowRight size={18} aria-hidden="true" /></Link>
          <SavedLiveRegion />
        </footer>
      </section>
    </dialog>
  )
}
