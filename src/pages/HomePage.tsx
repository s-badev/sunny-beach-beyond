import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CoastHero } from '../components/sections/CoastHero'
import { useCopy } from '../i18n/useCopy'
import type { CopyKey } from '../i18n/copy'
import './HomePage.css'

const entries: { to: string; title: CopyKey; body: CopyKey }[] = [
  { to: '/discover?view=beaches', title: 'home.beaches.title', body: 'home.beaches.body' },
  { to: '/plan?rhythm=old-town', title: 'home.oldTown.title', body: 'home.oldTown.body' },
  { to: '/plan?rhythm=night', title: 'home.night.title', body: 'home.night.body' },
]

export function HomePage() {
  const text = useCopy()

  return (
    <div className="coast-home">
      <CoastHero />
      <section className="coast-entries" aria-labelledby="coast-entries-title" data-no-translate>
        <div className="coast-container">
          <div className="coast-entries__intro">
            <h2 id="coast-entries-title">{text('home.heading')}</h2>
            <p>{text('home.intro')}</p>
          </div>
          <div className="coast-entries__grid">
            {entries.map((entry) => (
              <Link className="coast-focus coast-entry" key={entry.to} to={entry.to}>
                <span className="coast-entry__title">{text(entry.title)}</span>
                <span className="coast-entry__body">{text(entry.body)}</span>
                <ArrowUpRight size={22} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
