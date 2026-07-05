import { motion, useReducedMotion, type Variants } from 'framer-motion'
import { ArrowRight, BookOpen, Compass, MapPinned } from 'lucide-react'
import { Link } from 'react-router-dom'
import heroImage from '../../assets/sunny-beach-hero.png'
import { useLanguage } from '../../i18n/useLanguage'
import { FieldGuideLabel, FieldNote, ImageCaption } from '../ui/FieldGuide'

const tocLinks = [
  { to: '/vibes', label: 'Vibes', note: 'Mood compass' },
  { to: '/areas', label: 'Areas', note: 'Area entries' },
  { to: '/beaches', label: 'Beaches', note: 'Coastal ledger' },
  { to: '/nightlife', label: 'Nightlife', note: 'Nocturnal log' },
  { to: '/notes', label: 'Notes', note: 'Field notes' },
  { to: '/map', label: 'Map', note: 'Chart preview' },
  { to: '/places', label: 'Places', note: 'Place entries' },
  { to: '/routes', label: 'Routes', note: 'Charted routes' },
  { to: '/archive', label: 'Archive', note: 'Specimen drawer' },
]

const fieldStats = [
  ['42.695 N', '27.710 E'],
  ['04 zones', 'Sunny Beach to Elenite'],
  ['09 chapters', 'practical coast index'],
]

export function Hero() {
  const prefersReducedMotion = useReducedMotion()
  const { language, t } = useLanguage()
  const titleLines = language === 'bg' ? [['Слънчев', 'бряг'], ['и', 'отвъд.']] : [['Sunny', 'Beach'], ['&', 'Beyond.']]
  const titleContainer: Variants = {
    show: {
      transition: {
        staggerChildren: 0.09,
        delayChildren: 0.12,
      },
    },
  }
  const titleWord: Variants = {
    hidden: { opacity: 0, y: '0.72em' },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.72, ease: [0.22, 1, 0.36, 1] as const },
    },
  }

  return (
    <section id="hero" className="field-guide-section relative min-h-[calc(100svh-4.25rem)] overflow-hidden px-4 pb-12 pt-24 text-[color:var(--ink)] sm:px-8 sm:pb-16 sm:pt-28">
      <div className="grain absolute inset-0 opacity-18" aria-hidden="true" />
      <div className="section-inner">
        <motion.div
          className="grid min-h-[calc(100svh-10rem)] gap-8 lg:grid-cols-[minmax(0,0.96fr)_minmax(22rem,0.74fr)] lg:items-center"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <FieldGuideLabel number="Field Entry No. 001">Coastal Bulgaria field guide</FieldGuideLabel>
              <FieldGuideLabel>Summer edition / Black Sea</FieldGuideLabel>
            </div>

            <motion.h1
              className="monograph-title mt-7 max-w-5xl text-balance font-serif text-[3rem] font-semibold leading-[0.94] text-[color:var(--ink)] sm:text-7xl lg:text-8xl"
              aria-label={language === 'bg' ? 'Слънчев бряг и отвъд.' : 'Sunny Beach & Beyond.'}
              initial={prefersReducedMotion ? false : 'hidden'}
              animate="show"
              variants={titleContainer}
            >
              {titleLines.map((line, lineIndex) => (
                <span key={line.join(' ')} className={`block overflow-hidden ${lineIndex === 1 ? 'text-[color:var(--sea-deep)]' : ''}`}>
                  {line.map((word, wordIndex) => (
                    <motion.span
                      key={`${word}-${wordIndex}`}
                      className="inline-block pr-[0.18em]"
                      variants={prefersReducedMotion ? undefined : titleWord}
                    >
                      {word}
                    </motion.span>
                  ))}
                </span>
              ))}
            </motion.h1>

            <p className="mt-6 max-w-2xl text-pretty text-lg font-semibold leading-8 text-[color:var(--sea-deep)]/82">
              A calm field guide to beaches, areas, routes, nightlife, local notes and archive fragments along the Bulgarian Black Sea coast.
            </p>

            <div className="mt-7 grid gap-2 border-y border-[color:var(--sea-deep)]/14 py-4 sm:grid-cols-3">
              {fieldStats.map(([value, label]) => (
                <div key={value} className="min-w-0">
                  <p className="font-serif text-2xl leading-none text-[color:var(--ink)]">{value}</p>
                  <p className="mt-1 font-mono text-[0.64rem] font-bold uppercase tracking-[0.14em] text-[color:var(--muted-foreground)]">{label}</p>
                </div>
              ))}
            </div>

            <div className="mt-7 grid gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(16rem,0.55fr)]">
              <FieldNote label="Local Verdict">
                Start with the day rhythm, not the postcard. Noise, shade, transport and timing matter more than distance on a summer coast.
              </FieldNote>
              <div className="field-panel p-4">
                <p className="inline-flex items-center gap-2 font-mono text-[0.66rem] font-bold uppercase tracking-[0.14em] text-[color:var(--sand-deep)]">
                  <Compass size={14} aria-hidden="true" />
                  Coordinates
                </p>
                <p className="mt-2 text-sm font-semibold leading-6 text-[color:var(--muted-foreground)]">
                  Burgas Bay field notes, observed between Sunny Beach, Nessebar, Sveti Vlas and Elenite.
                </p>
              </div>
            </div>

            <nav className="mt-8" aria-label={t('Primary navigation')}>
              <div className="flex items-center gap-4">
                <p className="font-mono text-[0.68rem] font-bold uppercase tracking-[0.18em] text-[color:var(--coral)]">Coastal ledger</p>
                <span className="monograph-divider h-px flex-1 text-[color:var(--sea-deep)]" aria-hidden="true" />
              </div>
              <div className="field-ledger contact-sheet mt-3 grid pt-3 pb-3 sm:grid-cols-3">
                {tocLinks.map((link, index) => (
                  <Link key={link.to} to={link.to} className="field-ledger-row group flex min-w-0 items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-[color:var(--foam)]/58 sm:[&:nth-child(-n+3)]:border-t-0 sm:[&:not(:nth-child(3n+1))]:border-l sm:[&:not(:nth-child(3n+1))]:border-l-[color:var(--sea-deep)]/12">
                    <span className="min-w-0">
                      <span className="font-mono text-[0.64rem] font-bold uppercase tracking-[0.13em] text-[color:var(--sand-deep)]">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="mt-1 block font-serif text-xl leading-tight text-[color:var(--ink)]">{link.label}</span>
                      <span className="mt-0.5 block truncate text-xs font-semibold text-[color:var(--muted-foreground)]">{link.note}</span>
                    </span>
                    <ArrowRight size={15} className="shrink-0 text-[color:var(--sea-deep)] transition group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </nav>
          </div>

          <aside className="min-w-0">
            <div className="field-panel p-3">
              <div className="relative overflow-hidden rounded-[0.45rem] border border-[color:var(--sea-deep)]/12 bg-[color:var(--sea-deep)]">
                <motion.img
                  src={heroImage}
                  alt="Sunny Beach coastline"
                  className="aspect-[4/5] w-full object-cover opacity-95 saturate-[0.92]"
                  style={{ objectPosition: 'center center' }}
                  animate={prefersReducedMotion ? undefined : { scale: [1.002, 1.018, 1.002] }}
                  transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
                />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,63,77,0.02),rgba(7,63,77,0.18))]" aria-hidden="true" />
                <div className="absolute left-4 top-4 rounded-[0.35rem] border border-white/26 bg-[color:var(--night)]/36 px-3 py-1.5 font-mono text-[0.62rem] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-sm">
                  Observed Coastline
                </div>
              </div>
              <ImageCaption>Plate 01 / Sunny Beach coastline / use as orientation, not as a booking promise.</ImageCaption>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link to="/map" className="interactive-control field-panel flex items-center gap-3 p-4 text-[color:var(--ink)] hover:bg-[color:var(--foam)]/62">
                <MapPinned size={18} className="text-[color:var(--sea-deep)]" aria-hidden="true" />
                <span className="text-sm font-bold leading-5">Open chart map</span>
              </Link>
              <Link to="/beaches" className="interactive-control field-panel flex items-center gap-3 p-4 text-[color:var(--ink)] hover:bg-[color:var(--foam)]/62">
                <BookOpen size={18} className="text-[color:var(--sea-deep)]" aria-hidden="true" />
                <span className="text-sm font-bold leading-5">Read the ledger</span>
              </Link>
            </div>
          </aside>
        </motion.div>
      </div>
    </section>
  )
}
