import { useEffect, useRef, useSyncExternalStore, type MouseEvent } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AskAllDialog } from '../components/meet/AskAllDialog'
import { CharacterCard } from '../components/meet/CharacterCard'
import { CharacterDialog } from '../components/meet/CharacterDialog'
import { CharacterInitial } from '../components/meet/CharacterPortrait'
import { BackLink } from '../components/navigation/BackLink'
import { AccentText } from '../components/ui/AccentText'
import { getGeneralQuestionAnswers, getGeneralQuestions, useGuessData } from '../data/guessData'
import type { MeetCharacter } from '../data/meetCharacters'
import { useCopy } from '../i18n/useCopy'
import { useLanguage } from '../i18n/useLanguage'
import { areaIds, type AreaId } from '../lib/guideContent'
import { charactersInArea, findCharacter, findGeneralQuestion, readGuessArea, readGuessTab, type GuessTab } from '../lib/meet'
import { areaMedia } from './guideMedia'
import './GuidePages.css'
import '../components/meet/meet.css'

// The dialogs are part of the address (?char=, ?q=), so Back closes them. A dialog opened from this page
// carries this marker, which tells "close" to go back; a dialog reached by a link or a reload closes in place.
const dialogMarker = { meetDialog: true }
const isDialogEntry = (state: unknown) => typeof state === 'object' && state !== null && 'meetDialog' in state

function guessUrl(tab: GuessTab, area: AreaId | 'all') {
  const params = new URLSearchParams()
  if (tab === 'all') params.set('tab', 'all')
  if (area !== 'all') params.set('area', area)
  const query = params.toString()
  return '/guess' + (query ? '?' + query : '')
}

const isPlainClick = (event: MouseEvent) => event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey

// Match the two responsive switches in .meet-grid.
const portraitGridQueries = ['(max-width: 760px)', '(max-width: 1100px)']

function subscribeToPortraitGrid(onChange: () => void) {
  const queries = portraitGridQueries.map(query => matchMedia(query))
  queries.forEach(query => query.addEventListener('change', onChange))
  return () => queries.forEach(query => query.removeEventListener('change', onChange))
}

function firstRowSize() {
  const breakpoint = portraitGridQueries.findIndex(query => matchMedia(query).matches)
  return breakpoint === -1 ? 4 : breakpoint + 2
}

export function GuessPage() {
  const firstRow = useSyncExternalStore(subscribeToPortraitGrid, firstRowSize, () => 4)
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { language } = useLanguage()
  const text = useCopy()
  const { data, isSlowLoading } = useGuessData()
  const tab = readGuessTab(searchParams.get('tab'))
  const area = readGuessArea(searchParams.get('area'))
  const character = findCharacter(searchParams.get('char'))
  const generalQuestions = getGeneralQuestions(data)
  const question = tab === 'all' && !character ? findGeneralQuestion(searchParams.get('q'), data) : null
  const opener = useRef<string | null>(null)
  const closing = useRef(false)

  useEffect(() => { closing.current = false }, [character?.id, question?.id])

  function openDialog(change: (params: URLSearchParams) => void, openerId: string) {
    opener.current = openerId
    const next = new URLSearchParams(searchParams)
    change(next)
    setSearchParams(next, { state: dialogMarker })
  }

  function closeDialog() {
    if (closing.current) return
    if (isDialogEntry(location.state)) {
      closing.current = true
      navigate(-1)
    } else {
      const next = new URLSearchParams(searchParams)
      next.delete('char')
      next.delete('q')
      setSearchParams(next, { replace: true })
    }
  }

  function openCharacter(event: MouseEvent<HTMLAnchorElement>, picked: MeetCharacter) {
    if (!isPlainClick(event)) return
    event.preventDefault()
    // From "Ask everyone" the card replaces the question's dialog instead of stacking on it.
    if (question) {
      const next = new URLSearchParams(searchParams)
      next.delete('q')
      next.set('char', picked.id)
      setSearchParams(next, { replace: true, state: location.state })
      return
    }
    openDialog(params => params.set('char', picked.id), event.currentTarget.id)
  }

  const restoreFocus = () => (opener.current ? document.getElementById(opener.current) : undefined)
  const characters = charactersInArea(area)
  const areaCount = (choice: AreaId | 'all') => charactersInArea(choice).length
  const guessHero = areaMedia['sunny-beach']

  return (
    <div className="guide-page guide-page--meet" data-page-path="/guess" data-no-translate aria-busy={isSlowLoading || undefined}>
      <header className="page-hero page-hero--guess">
        <div className="page-hero__media">
          <img
            src={guessHero.small}
            srcSet={`${guessHero.small} ${guessHero.smallWidth}w, ${guessHero.large} ${guessHero.width}w`}
            sizes="(max-width: 767px) 150vw, 100vw"
            width={guessHero.width}
            height={guessHero.height}
            alt=""
            aria-hidden="true"
            loading="eager"
            fetchPriority="high"
          />
        </div>
        <div className="page-hero__shade" aria-hidden="true" />
        <div className="coast-container page-hero__grid">
          <BackLink variant="hero" />
          <div className="page-hero__text">
            <p className="page-hero__eyebrow">{text('meet.kicker')}</p>
            <h1 key={text('meet.titleLead')} className="motion-rise" style={{ animationDelay: '70ms' }}>
              <AccentText value={`${text('meet.titleLead')} ${text('meet.titleAccent')}`} word={text('meet.titleAccent')} tone="dark" />
            </h1>
            <p className="page-hero__lead">{text('meet.intro')}</p>
            <p className="page-hero__note">{text('meet.note')}</p>
          </div>
        </div>
      </header>
      <div className="coast-container meet-body">
        <div className="meet-tabs-row">
          <nav className="choice-group" aria-label={`${text('meet.titleLead')} ${text('meet.titleAccent')}`}>
            <Link className="choice-chip" replace to={guessUrl('characters', area)} aria-current={tab === 'characters' ? 'page' : undefined}>{text('meet.tabCharacters')}</Link>
            <Link className="choice-chip" replace to={guessUrl('all', area)} aria-current={tab === 'all' ? 'page' : undefined}>{text('meet.tabAll')}</Link>
          </nav>
          <span className="meet-loading" role="status" aria-live="polite">{isSlowLoading ? text('meet.loading') : ''}</span>
        </div>
        {tab === 'characters' ? <>
          <nav className="meet-areas" aria-label={text('discover.areaLabel')}>
            {(['all', ...areaIds] as const).map(choice => <Link key={choice} replace to={guessUrl(tab, choice)} aria-current={area === choice ? 'page' : undefined}>
              <span>{choice === 'all' ? text('discover.allAreas') : text(`area.${choice}`)}</span>
              <small aria-hidden="true">{areaCount(choice)}</small>
            </Link>)}
          </nav>
          <h2 className="meet-sr-only">{text('meet.kicker')}</h2>
          <div className="meet-grid">
            {characters.map((item, index) => <CharacterCard key={item.id} character={item} context="page" headingLevel={3} eager={index < firstRow} onOpen={openCharacter} />)}
          </div>
        </> : <section className="meet-all" aria-labelledby="meet-all-title">
          <h2 id="meet-all-title">{text('meet.allTitle')}</h2>
          <p>{text('meet.allIntro')}</p>
          <ul className="meet-all__list">
            {generalQuestions.map(item => {
              const respondents = getGeneralQuestionAnswers(item.id, data)
              return <li key={item.id}>
                <Link id={`meet-question-${item.id}`} className="meet-all__row" to={`/guess?tab=all&q=${item.id}`} aria-haspopup="dialog"
                  onClick={event => {
                    if (!isPlainClick(event)) return
                    event.preventDefault()
                    openDialog(params => { params.set('tab', 'all'); params.set('q', item.id) }, event.currentTarget.id)
                  }}>
                  <b>{item[language]}</b>
                  <span className="meet-all__avatars">{respondents.map(ans => { const c = findCharacter(ans.character_id); return c ? <CharacterInitial key={ans.character_id} character={c} /> : null })}</span>
                </Link>
              </li>
            })}
          </ul>
        </section>}
      </div>
      {character && <CharacterDialog key={character.id} character={character} data={data} isSlowLoading={isSlowLoading} onClose={closeDialog} restoreFocus={restoreFocus} />}
      {question && <AskAllDialog key={question.id} question={question} data={data} isSlowLoading={isSlowLoading} onClose={closeDialog} restoreFocus={restoreFocus} onOpenCharacter={openCharacter} />}
    </div>
  )
}
