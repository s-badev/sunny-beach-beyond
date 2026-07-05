import { motion } from 'framer-motion'
import {
  Archive,
  BookOpen,
  Camera,
  Compass,
  MapPinned,
  Moon,
  Route,
  Sparkles,
  Umbrella,
  type LucideIcon,
} from 'lucide-react'
import heroImage from '../assets/sunny-beach-hero.png'
import archiveImage from '../assets/section-backgrounds/sunny-beach-archive.png'
import beachImage from '../assets/section-backgrounds/sunny-beach-beachfront.png'
import nightlifeImage from '../assets/section-backgrounds/sunny-beach-nightlife.png'
import vlasMarinaImage from '../assets/section-backgrounds/vlas-marina.png'
import { EditorialDivider, EditorialLabel, ImageCaption, TableOfContentsLink } from '../components/ui/Editorial'
import { fadeUp, MotionSection, staggerContainer } from '../components/ui/motion'
import { useLanguage } from '../i18n/useLanguage'

type LocalizedText = {
  en: string
  bg: string
}

type HomeRouteCard = {
  to: string
  title: LocalizedText
  description: LocalizedText
  meta: LocalizedText
  icon: LucideIcon
}

const routeCards: HomeRouteCard[] = [
  {
    to: '/vibes',
    title: { en: 'Vibes', bg: 'Настроения' },
    description: { en: 'Start with the mood of the day.', bg: 'Започни от настроението на деня.' },
    meta: { en: 'Mood compass', bg: 'Компас' },
    icon: Sparkles,
  },
  {
    to: '/areas',
    title: { en: 'Areas', bg: 'Зони' },
    description: { en: 'Choose the right base on the coast.', bg: 'Избери правилната база по брега.' },
    meta: { en: 'Stay logic', bg: 'Къде да отседнеш' },
    icon: Compass,
  },
  {
    to: '/beaches',
    title: { en: 'Beaches', bg: 'Плажове' },
    description: { en: 'Compare sand, access, crowd and calm.', bg: 'Сравни пясък, достъп, тълпи и спокойствие.' },
    meta: { en: 'Coastal index', bg: 'Плажен индекс' },
    icon: Umbrella,
  },
  {
    to: '/nightlife',
    title: { en: 'Nightlife', bg: 'Нощен живот' },
    description: { en: 'Plan the night from sunset to return.', bg: 'Планирай нощта от залез до прибиране.' },
    meta: { en: 'Nocturnal shift', bg: 'Нощна смяна' },
    icon: Moon,
  },
  {
    to: '/notes',
    title: { en: 'Notes', bg: 'Бележки' },
    description: { en: 'Local rules for timing and rhythm.', bg: 'Локални правила за време и ритъм.' },
    meta: { en: 'Field notes', bg: 'Бележки' },
    icon: BookOpen,
  },
  {
    to: '/map',
    title: { en: 'Map', bg: 'Карта' },
    description: { en: 'Filter places and save route stops.', bg: 'Филтрирай места и запази спирки.' },
    meta: { en: 'Planner', bg: 'Планер' },
    icon: MapPinned,
  },
  {
    to: '/places',
    title: { en: 'Places', bg: 'Места' },
    description: { en: 'Find food, views, walks and stops.', bg: 'Намери храна, гледки, разходки и спирки.' },
    meta: { en: 'Guide index', bg: 'Индекс' },
    icon: Camera,
  },
  {
    to: '/routes',
    title: { en: 'Routes', bg: 'Маршрути' },
    description: { en: 'Turn a day into a practical route.', bg: 'Превърни деня в практичен маршрут.' },
    meta: { en: 'Route planner', bg: 'Маршрути' },
    icon: Route,
  },
  {
    to: '/archive',
    title: { en: 'Archive', bg: 'Архив' },
    description: { en: 'Read the coast as then and now.', bg: 'Прочети брега като тогава и сега.' },
    meta: { en: 'Postcards', bg: 'Картички' },
    icon: Archive,
  },
]

const editionCopy = {
  en: {
    label: 'Bulgarian Black Sea field guide',
    edition: 'Summer edition / 42.695 N, 27.710 E',
    title: 'Sunny Beach & Beyond',
    body: 'A personal coastal notebook for beaches, nightlife, old-town walks, marina evenings, archive fragments and the small decisions that make summer easier.',
    contents: 'Table of contents',
    photoLabel: 'Opening plate',
    photoCaption: 'Sunny Beach, Nessebar, Sveti Vlas and Elenite read as one practical coast.',
    sideLabel: 'Field guide logic',
    sideText: 'Start with mood, compare the coast, then move into routes, places and local notes when the day needs structure.',
    plate: 'Plate',
    strip: ['Warm paper', 'Deep sea ink', 'Real coast', 'Local rhythm'],
  },
  bg: {
    label: 'Полеви гид за българското Черноморие',
    edition: 'Лятно издание / 42.695 N, 27.710 E',
    title: 'Sunny Beach & Beyond',
    body: 'Личен крайбрежен бележник за плажове, нощен живот, стар град, марина вечери, архивни следи и малките решения, които правят лятото по-лесно.',
    contents: 'Съдържание',
    photoLabel: 'Първа плоча',
    photoCaption: 'Слънчев бряг, Несебър, Свети Влас и Елените като едно практично крайбрежие.',
    sideLabel: 'Логика на гида',
    sideText: 'Започни с настроение, сравни брега и после отвори маршрути, места и локални бележки, когато денят има нужда от структура.',
    plate: 'Плоча',
    strip: ['Топла хартия', 'Морско мастило', 'Реален бряг', 'Локален ритъм'],
  },
}

export function HomePage() {
  const { language } = useLanguage()
  const copy = editionCopy[language]

  return (
    <MotionSection
      id="hero"
      data-no-translate
      className="section-shell min-h-[calc(100svh-5rem)] overflow-hidden bg-[linear-gradient(120deg,#f4ead6_0%,#fff8e8_42%,#e8f4ef_100%)] pb-16 pt-8 sm:pb-20 sm:pt-12 lg:pb-24 lg:pt-14"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(114,88,61,0.08)_0_1px,transparent_1px),linear-gradient(rgba(114,88,61,0.06)_0_1px,transparent_1px)] bg-[length:38px_100%,100%_30px]"
        aria-hidden="true"
      />
      <div className="grain absolute inset-0 opacity-18" aria-hidden="true" />

      <div className="section-inner">
        <motion.div
          variants={fadeUp}
          className="grid min-h-[calc(100svh-11rem)] overflow-hidden border border-[color:var(--sand-deep)]/24 bg-[color:var(--paper-soft)] shadow-[0_22px_62px_rgba(73,52,31,0.12)] lg:grid-cols-[0.94fr_1.06fr]"
        >
          <section className="flex min-w-0 flex-col p-5 sm:p-8 lg:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <EditorialLabel>{copy.label}</EditorialLabel>
              <span className="font-mono text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[color:var(--sand-deep)]">{copy.edition}</span>
            </div>

            <div className="mt-10 max-w-2xl lg:mt-14">
              <h1 className="text-balance font-serif text-[3.25rem] font-semibold leading-[0.9] text-[color:var(--ink)] sm:text-7xl lg:text-[5.8rem]">
                {copy.title}
              </h1>
              <p className="mt-6 max-w-xl text-pretty text-lg font-semibold leading-8 text-[color:var(--sea-deep)]/82">{copy.body}</p>
            </div>

            <div className="mt-8 grid gap-3 border-y border-[color:var(--sand-deep)]/20 py-4 sm:grid-cols-4">
              {copy.strip.map((item) => (
                <span key={item} className="font-mono text-[0.66rem] font-bold uppercase tracking-[0.14em] text-[color:var(--muted-foreground)]">
                  {item}
                </span>
              ))}
            </div>

            <div className="mt-7">
              <EditorialLabel>{copy.contents}</EditorialLabel>
              <motion.nav className="mt-4 border-t border-[color:var(--sand-deep)]/18" variants={staggerContainer} aria-label={copy.contents}>
                {routeCards.map((card, index) => (
                  <motion.div key={card.to} variants={fadeUp}>
                    <TableOfContentsLink
                      to={card.to}
                      index={String(index + 1).padStart(2, '0')}
                      title={card.title[language]}
                      description={`${card.meta[language]} / ${card.description[language]}`}
                    />
                  </motion.div>
                ))}
              </motion.nav>
            </div>
          </section>

          <aside className="relative min-h-[34rem] overflow-hidden bg-[color:var(--sea-deep)] lg:min-h-full">
            <img src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-95 saturate-[0.96] brightness-[1.05]" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(3,17,31,0.02),rgba(3,17,31,0.36)),linear-gradient(112deg,rgba(3,17,31,0.54),rgba(3,17,31,0.03)_56%)]" aria-hidden="true" />
            <div className="absolute inset-4 border border-white/18 sm:inset-6" aria-hidden="true" />

            <div className="absolute left-5 top-5 max-w-sm sm:left-8 sm:top-8">
              <ImageCaption label={copy.photoLabel} caption={copy.photoCaption} />
            </div>

            <div className="absolute bottom-5 left-5 right-5 grid gap-3 sm:bottom-8 sm:left-8 sm:right-8 md:grid-cols-3">
              {[beachImage, nightlifeImage, archiveImage].map((image, index) => (
                <div key={image} className="relative aspect-[4/3] overflow-hidden border border-white/16 bg-white/10">
                  <img src={image} alt="" className="h-full w-full object-cover opacity-88 saturate-[0.86]" loading="lazy" />
                  <span className="absolute left-3 top-3 rounded-full bg-[color:var(--night)]/70 px-2.5 py-1 font-mono text-[0.62rem] font-bold text-white/82">
                    {copy.plate} {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
              ))}
            </div>

            <div className="absolute right-5 top-1/2 hidden max-w-[13rem] -translate-y-1/2 border border-white/18 bg-[color:var(--night)]/64 p-4 text-white xl:block">
              <EditorialLabel tone="dark">{copy.sideLabel}</EditorialLabel>
              <p className="mt-3 text-sm font-medium leading-6 text-white/78">{copy.sideText}</p>
              <EditorialDivider tone="dark" />
              <img src={vlasMarinaImage} alt="" className="mt-4 aspect-[4/3] w-full object-cover opacity-84 saturate-[0.85]" loading="lazy" />
            </div>
          </aside>
        </motion.div>
      </div>
    </MotionSection>
  )
}
