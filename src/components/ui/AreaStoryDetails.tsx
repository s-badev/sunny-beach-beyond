import { animate } from 'framer-motion'
import { useEffect, useRef } from 'react'
import type { AreaCopyPart, AreaFact, AreaStory } from '../../data/areaStories'
import { useCopy } from '../../i18n/useCopy'
import { useLanguage } from '../../i18n/useLanguage'
import { localize } from '../../lib/guideContent'
import { useMotionPreference } from './useMotionPreference'
import './AreaStoryDetails.css'

function FactValue({ fact, active }: { fact: AreaFact; active: boolean }) {
  const { language } = useLanguage()
  const reducedMotion = useMotionPreference()
  const value = localize(fact.value, language)
  const display = useRef<HTMLSpanElement>(null)
  const counted = useRef(false)

  useEffect(() => {
    if (!active) { counted.current = false; return }
    if (counted.current || fact.countTo === undefined) return
    counted.current = true
    if (reducedMotion) return
    const controls = animate(0, fact.countTo, {
      duration: 1.2, ease: [0.16, 1, 0.3, 1],
      onUpdate: latest => { if (display.current) display.current.textContent = String(Math.round(latest)) },
    })
    // Closing, switching records or enabling reduced motion settles the value.
    return () => controls.complete()
  }, [active, fact.countTo, reducedMotion, value])

  return <><span ref={display} aria-hidden="true" data-count-to={fact.countTo}>{value}</span><span className="discover-sr-only">{value}</span></>
}

export function AreaStoryDetails({ story, active }: { story: AreaStory; active: boolean }) {
  const { language } = useLanguage()
  const text = useCopy()
  const resolve = (part: AreaCopyPart | undefined, fallback: { bg: string; en: string } | undefined) => part ? text(part.key) : fallback ? localize(fallback, language) : ''
  const lead = resolve(story.copyParts?.lead, story.lead)
  const profile = story.copyParts?.profile?.map(part => text(part.key)).join(' ') ?? resolve(undefined, story.profile)
  const todo = story.copyParts?.todo?.map(part => text(part.key)) ?? story.todo.map(item => localize(item, language))
  const forWhom = resolve(story.copyParts?.forWhom, story.forWhom)
  const practicalNote = resolve(story.copyParts?.practicalNote, story.practicalNote)
  return <div className="discover-area" data-no-translate>
    <p className="discover-dialog__lead">{lead}</p>
    {story.facts.length > 0 && <dl className="discover-area__facts" aria-label={text('discover.areaFacts')}>
      {story.facts.map(fact => <div key={fact.id} data-fact={fact.id}>
        <dt><a href={fact.source.url} title={localize(fact.source.label, language)}>{localize(fact.label, language)}</a></dt>
        <dd><FactValue fact={fact} active={active} /></dd>
      </div>)}
    </dl>}
    {profile && <p className="discover-area__profile">{profile}</p>}
    {story.nightlife && <section className="discover-area__nightlife" aria-labelledby="discover-area-nightlife">
      <h3 id="discover-area-nightlife">{text('discover.areaNightlife')}</h3>
      <p>{localize(story.nightlife.text, language)}</p>
    </section>}
    {story.history && story.history.length > 0 && <section aria-labelledby="discover-area-history">
      <h3 id="discover-area-history">{text('discover.areaHistory')}</h3>
      <ul className="discover-area__history">{story.history.map(point => <li key={point.period.en}>
        <a href={point.source.url}>{localize(point.period, language)}</a> — {localize(point.text, language)}
      </li>)}</ul>
    </section>}
    {todo.length > 0 && <section aria-labelledby="discover-area-todo">
      <h3 id="discover-area-todo">{text('discover.activities')}</h3>
      <ul className="discover-area__todo">{todo.map((item, index) => <li key={story.copyParts?.todo?.[index]?.key ?? story.todo[index].en}>{item}</li>)}</ul>
    </section>}
    {forWhom && <section aria-labelledby="discover-area-for-whom">
      <h3 id="discover-area-for-whom">{text('discover.goodFor')}</h3>
      <p>{forWhom}</p>
    </section>}
    {practicalNote && <p className="discover-area__practical"><strong>{text('discover.areaPractical')}:</strong> {practicalNote}</p>}
  </div>
}
