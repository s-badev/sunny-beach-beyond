import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCopy } from '../../i18n/useCopy'
import type { CopyKey } from '../../i18n/copy'
import type { PlanRhythm } from '../../lib/guideContent'
import './PlanTeaser.css'

const routes: { id: PlanRhythm; needle: number }[] = [
  { id: 'beach', needle: -10 },
  { id: 'old-town', needle: -3 },
  { id: 'sunset', needle: 5 },
  { id: 'night', needle: 11 },
]

export function PlanTeaser() {
  const [active, setActive] = useState<PlanRhythm | null>(null)
  const reducedMotion = useReducedMotion()
  const text = useCopy()
  const angle = reducedMotion ? 0 : routes.find((route) => route.id === active)?.needle ?? 0

  return (
    <section className="plan-teaser" aria-labelledby="plan-teaser-title" data-no-translate onMouseLeave={() => setActive(null)}>
      <div className="coast-container plan-teaser__layout">
        <div className="plan-teaser__intro">
          <svg className="plan-teaser__compass" viewBox="0 0 140 140" aria-hidden="true">
            <circle cx="70" cy="70" r="56" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="70" cy="70" r="5" fill="currentColor" />
            <g className="plan-teaser__needle" style={{ transform: `rotate(${angle}deg)` }}>
              <path d="M70 25 79 70 70 62 61 70Z" fill="currentColor" />
              <path d="M70 115 61 70 70 78 79 70Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </g>
          </svg>
          <h2 id="plan-teaser-title">{text('teaser.title')}</h2>
          <p>{text('teaser.intro')}</p>
          <Link className="coast-focus plan-teaser__all" to="/plan">
            {text('teaser.action')} <ArrowUpRight size={20} aria-hidden="true" />
          </Link>
        </div>
        <div className="plan-teaser__routes">
          {routes.map((route, index) => (
            <motion.div
              key={route.id}
              initial={reducedMotion ? false : { opacity: 0, y: 16 }}
              whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: .2 }}
              transition={{ duration: .7, delay: index * .08, ease: [0.22, 1, 0.36, 1] }}
            >
              <Link
                className="coast-focus plan-teaser__route"
                to={`/plan?rhythm=${route.id}`}
                onMouseEnter={() => setActive(route.id)}
                onFocus={() => setActive(route.id)}
                onBlur={() => setActive(null)}
              >
                <span className="plan-teaser__number">{String(index + 1).padStart(2, '0')}</span>
                <span className="plan-teaser__route-copy">
                  <strong>{text(`plan.${route.id}` as CopyKey)}</strong>
                  <span>{text(`teaser.${route.id}.note` as CopyKey)}</span>
                </span>
                <ArrowUpRight size={23} aria-hidden="true" />
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
