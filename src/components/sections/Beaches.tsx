import { motion } from 'framer-motion'
import { BadgeCheck, Clock3, Footprints, Navigation, ShieldCheck, Sun, Users, Waves } from 'lucide-react'
import beachfrontImage from '../../assets/section-backgrounds/sunny-beach-beachfront.png'
import { beaches } from '../../data/beaches'
import { useLanguage } from '../../i18n/useLanguage'
import { EditorialDivider, EditorialLabel, FieldNoteCard } from '../ui/Editorial'
import { fadeUp, MotionSection, staggerContainer } from '../ui/motion'
import { SectionBackground } from '../ui/SectionBackground'

type LocalizedText = {
  en: string
  bg: string
}

type BeachIndexItem = {
  name: LocalizedText
  area: LocalizedText
  bestFor: LocalizedText
  avoidIf: LocalizedText
  bestTime: LocalizedText
  afterPlan: LocalizedText
  read: LocalizedText
  note: LocalizedText
  metrics: {
    crowd: number
    calm: number
    access: number
    family: number
  }
  tags: {
    en: string[]
    bg: string[]
  }
}

const beachIndex: Record<string, BeachIndexItem> = {
  'central-sunny-beach': {
    name: { en: 'Central Sunny Beach', bg: 'Централен Слънчев бряг' },
    area: { en: 'Sunny Beach', bg: 'Слънчев бряг' },
    bestFor: { en: 'First visit / easiest access / lively promenade', bg: 'Първо посещение / лесен достъп / оживена алея' },
    avoidIf: { en: 'you want quiet sand or a low-stimulation day', bg: 'търсиш тих пясък или ден без много шум' },
    bestTime: { en: 'Morning, then late afternoon', bg: 'Сутрин, после късен следобед' },
    afterPlan: { en: 'Promenade walk or central dinner', bg: 'Алея или централна вечеря' },
    read: { en: 'The default resort beach: convenient, social, and easiest when nobody wants logistics.', bg: 'Основният курортен плаж: удобен, социален и най-лесен, когато никой не иска логистика.' },
    note: { en: 'Use it as the first-day baseline before comparing quieter edges.', bg: 'Използвай го като база за първия ден, преди да сравняваш по-тихи краища.' },
    metrics: { crowd: 86, calm: 28, access: 95, family: 64 },
    tags: { en: ['lively', 'first visit', 'easy access'], bg: ['оживено', 'първо посещение', 'лесен достъп'] },
  },
  'north-sunny-beach': {
    name: { en: 'North Sunny Beach', bg: 'Северен Слънчев бряг' },
    area: { en: 'Sunny Beach', bg: 'Слънчев бряг' },
    bestFor: { en: 'Calmer resort day / hotels / softer rhythm', bg: 'По-спокоен курортен ден / хотели / мек ритъм' },
    avoidIf: { en: 'you need to stay close to south-side bars', bg: 'искаш да си близо до южните барове' },
    bestTime: { en: 'Morning to early afternoon', bg: 'Сутрин до ранния следобед' },
    afterPlan: { en: 'Stay north for lunch, move only if energy rises', bg: 'Остани на север за обяд, мести се само при повече енергия' },
    read: { en: 'Still Sunny Beach, but with more breathing room and fewer forced decisions.', bg: 'Все още Слънчев бряг, но с повече въздух и по-малко принудени решения.' },
    note: { en: 'A good compromise when the group wants resort convenience without the central crush.', bg: 'Добър компромис, когато групата иска удобство без централната преса.' },
    metrics: { crowd: 52, calm: 68, access: 78, family: 78 },
    tags: { en: ['calmer', 'hotels', 'soft rhythm'], bg: ['по-спокойно', 'хотели', 'мек ритъм'] },
  },
  'south-sunny-beach': {
    name: { en: 'South Sunny Beach', bg: 'Южен Слънчев бряг' },
    area: { en: 'Sunny Beach', bg: 'Слънчев бряг' },
    bestFor: { en: 'Bars / toward Nessebar / higher energy', bg: 'Барове / към Несебър / повече енергия' },
    avoidIf: { en: 'you want a purely calm family beach day', bg: 'искаш изцяло спокоен семеен плажен ден' },
    bestTime: { en: 'Afternoon into evening', bg: 'Следобед към вечерта' },
    afterPlan: { en: 'Beach bars or a Nessebar-side walk', bg: 'Плажни барове или разходка към Несебър' },
    read: { en: 'A bridge beach: swim first, then choose bar energy or an old-town direction.', bg: 'Плаж мост: първо плуване, после барове или посока стар град.' },
    note: { en: 'Pick it when momentum matters more than stillness.', bg: 'Избери го, когато движението е по-важно от тишината.' },
    metrics: { crowd: 78, calm: 32, access: 82, family: 45 },
    tags: { en: ['bars', 'Nessebar route', 'energy'], bg: ['барове', 'към Несебър', 'енергия'] },
  },
  'nessebar-beach': {
    name: { en: 'Nessebar Beach', bg: 'Плаж Несебър' },
    area: { en: 'Nessebar', bg: 'Несебър' },
    bestFor: { en: 'Old town pairing / seasonal crowds / combined plan', bg: 'Стар град / сезонни тълпи / комбиниран план' },
    avoidIf: { en: 'you are trying to avoid transport friction', bg: 'искаш да избегнеш транспортно забавяне' },
    bestTime: { en: 'Morning or golden hour', bg: 'Сутрин или златен час' },
    afterPlan: { en: 'Old-town loop, view stop, dinner', bg: 'Обиколка в стария град, гледка, вечеря' },
    read: { en: 'Best when the beach is one chapter in a Nessebar day, not the whole plan.', bg: 'Най-добър, когато плажът е една глава от ден в Несебър, не целият план.' },
    note: { en: 'Time it around crowds and the reward becomes texture: sand, streets, views.', bg: 'Уцели времето около тълпите и наградата е текстура: пясък, улици, гледки.' },
    metrics: { crowd: 72, calm: 48, access: 58, family: 56 },
    tags: { en: ['old town', 'crowds', 'paired plan'], bg: ['стар град', 'тълпи', 'комбиниран план'] },
  },
  'sveti-vlas-beach': {
    name: { en: 'Sveti Vlas Beach', bg: 'Плаж Свети Влас' },
    area: { en: 'Sveti Vlas', bg: 'Свети Влас' },
    bestFor: { en: 'Marina / calmer swim / views', bg: 'Марина / по-спокойно плуване / гледки' },
    avoidIf: { en: 'you want the loudest resort energy nearby', bg: 'искаш най-шумната курортна енергия наблизо' },
    bestTime: { en: 'Late afternoon', bg: 'Късен следобед' },
    afterPlan: { en: 'Marina walk and sunset dinner', bg: 'Разходка на марината и вечеря по залез' },
    read: { en: 'A more polished beach day that naturally turns into a marina evening.', bg: 'По-подреден плажен ден, който естествено преминава в марина вечер.' },
    note: { en: 'Plan the return before you let the evening slow down.', bg: 'Планирай връщането, преди вечерта да се забави.' },
    metrics: { crowd: 46, calm: 78, access: 62, family: 76 },
    tags: { en: ['marina', 'calmer', 'views'], bg: ['марина', 'по-спокойно', 'гледки'] },
  },
  'elenite-beach': {
    name: { en: 'Elenite Beach', bg: 'Плаж Елените' },
    area: { en: 'Elenite', bg: 'Елените' },
    bestFor: { en: 'Quiet edge / planned transport / slower day', bg: 'Тих край / планиран транспорт / бавен ден' },
    avoidIf: { en: 'you want flexible hopping between areas', bg: 'искаш лесно прескачане между зони' },
    bestTime: { en: 'Full planned day', bg: 'Цял планиран ден' },
    afterPlan: { en: 'Stay put, lunch, long pause, return plan', bg: 'Остани на място, обяд, дълга пауза, план за връщане' },
    read: { en: 'The quietest edge in the index, but only if transport is solved first.', bg: 'Най-тихият край в индекса, но само ако транспортът е решен предварително.' },
    note: { en: 'Do less here on purpose. That is the point.', bg: 'Прави по-малко нарочно. Това е смисълът.' },
    metrics: { crowd: 36, calm: 90, access: 42, family: 78 },
    tags: { en: ['quiet edge', 'transport', 'slow day'], bg: ['тих край', 'транспорт', 'бавен ден'] },
  },
}

type BeachesProps = {
  selectedBeach: string
  onSelectBeach: (beachId: string) => void
}

function CompactMetric({ label, value }: { label: string; value: number }) {
  return (
    <div className="min-w-0">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[color:var(--sea-deep)]/62">{label}</span>
        <span className="font-mono text-[0.62rem] font-bold text-[color:var(--ink)]">{value}</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden bg-[color:var(--sand)]/45">
        <span className="block h-full bg-[color:var(--sea-deep)]" style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}

export function Beaches({ selectedBeach, onSelectBeach }: BeachesProps) {
  const { language } = useLanguage()
  const selectedBeachItem = beaches.find((beach) => beach.id === selectedBeach) ?? beaches[0]
  const selected = beachIndex[selectedBeachItem.id]
  const copy = {
    en: {
      section: 'Beaches',
      title: 'Coastal Index for choosing the right shoreline.',
      intro: 'A practical editorial comparison of the six beach zones by crowd, calm, access, family fit, best time and the plan after the swim.',
      selected: 'Selected shoreline',
      recommendation: 'Recommendation',
      bestFor: 'Best for',
      avoidIf: 'Avoid if',
      bestTime: 'Best time',
      afterPlan: 'After-beach plan',
      index: 'Coastal index',
      crowd: 'Crowd',
      calm: 'Calm',
      access: 'Access',
      family: 'Family',
      localRead: 'Local read',
      compare: 'Compare row',
    },
    bg: {
      section: 'Плажове',
      title: 'Крайбрежен индекс за избор на правилния плаж.',
      intro: 'Практично редакторско сравнение на шестте плажни зони според тълпи, спокойствие, достъп, семейна пригодност, най-добро време и план след плуване.',
      selected: 'Избран бряг',
      recommendation: 'Препоръка',
      bestFor: 'Най-добър за',
      avoidIf: 'Избягвай ако',
      bestTime: 'Най-добро време',
      afterPlan: 'План след плаж',
      index: 'Крайбрежен индекс',
      crowd: 'Тълпи',
      calm: 'Спокойствие',
      access: 'Достъп',
      family: 'Семейства',
      localRead: 'Локален прочит',
      compare: 'Сравни ред',
    },
  }[language]

  return (
    <MotionSection id="beaches" className="section-shell overflow-hidden bg-[linear-gradient(180deg,#fff8e8_0%,#f7efe0_48%,#edf7f2_100%)]">
      <SectionBackground
        image={beachfrontImage}
        position="center 48%"
        imageClassName="opacity-46 saturate-[0.95] contrast-[0.98]"
        overlay="bg-[linear-gradient(180deg,rgba(255,248,232,0.78)_0%,rgba(255,251,241,0.7)_42%,rgba(237,247,242,0.82)_100%),linear-gradient(90deg,rgba(255,248,232,0.78),rgba(255,255,255,0.3)_52%,rgba(255,248,232,0.7))]"
      />
      <div className="grain absolute inset-0 opacity-18" aria-hidden="true" />
      <div className="section-inner">
        <motion.div className="grid gap-8 border-b border-[color:var(--sand-deep)]/24 pb-7 lg:grid-cols-[0.86fr_1fr] lg:items-end" variants={fadeUp}>
          <div>
            <EditorialLabel>{copy.section}</EditorialLabel>
            <h2 className="mt-3 text-balance font-serif text-4xl font-semibold leading-tight text-[color:var(--ink)] sm:text-5xl">{copy.title}</h2>
          </div>
          <p className="max-w-2xl text-pretty text-lg font-semibold leading-8 text-[color:var(--sea-deep)]/78 lg:justify-self-end">{copy.intro}</p>
        </motion.div>

        <motion.div className="mt-7 grid gap-5 lg:grid-cols-[0.82fr_1.18fr]" variants={fadeUp}>
          <article className="border border-[color:var(--sand-deep)]/24 bg-[color:var(--paper-soft)] p-5 shadow-[0_14px_34px_rgba(73,52,31,0.07)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <EditorialLabel>{copy.selected}</EditorialLabel>
              <span className="inline-flex items-center gap-2 bg-[color:var(--sea-deep)] px-3 py-1.5 font-mono text-[0.66rem] font-bold uppercase tracking-[0.13em] text-white">
                <Waves size={14} aria-hidden="true" />
                {selected.area[language]}
              </span>
            </div>
            <h3 className="mt-5 font-serif text-4xl leading-none text-[color:var(--ink)] sm:text-5xl">{selected.name[language]}</h3>
            <p className="mt-4 text-base font-semibold leading-7 text-[color:var(--sea-deep)]">{selected.bestFor[language]}</p>
            <p className="mt-3 leading-7 text-[color:var(--muted-foreground)]">{selected.read[language]}</p>
            <EditorialDivider />
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <FieldNoteCard label={copy.bestTime} className="rounded-none">
                <p className="text-sm font-bold leading-6 text-[color:var(--ink)]">{selected.bestTime[language]}</p>
              </FieldNoteCard>
              <FieldNoteCard label={copy.afterPlan} className="rounded-none">
                <p className="text-sm font-bold leading-6 text-[color:var(--ink)]">{selected.afterPlan[language]}</p>
              </FieldNoteCard>
            </div>
            <div className="mt-3 border border-[color:var(--coral)]/22 bg-[color:var(--coral-soft)]/28 p-4">
              <p className="flex items-center gap-2 font-mono text-[0.66rem] font-bold uppercase tracking-[0.14em] text-[color:var(--coral)]">
                <ShieldCheck size={14} aria-hidden="true" />
                {copy.avoidIf}
              </p>
              <p className="mt-2 text-sm font-semibold leading-6 text-[color:var(--ink)]">{selected.avoidIf[language]}</p>
            </div>
          </article>

          <aside className="border border-[color:var(--sea-deep)]/16 bg-[rgba(255,251,241,0.96)] p-5 shadow-[0_12px_30px_rgba(73,52,31,0.06)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <EditorialLabel>{copy.recommendation}</EditorialLabel>
              <span className="font-mono text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[color:var(--sand-deep)]">{copy.localRead}</span>
            </div>
            <p className="mt-3 font-serif text-2xl leading-tight text-[color:var(--ink)]">{selected.note[language]}</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <CompactMetric label={copy.crowd} value={selected.metrics.crowd} />
              <CompactMetric label={copy.calm} value={selected.metrics.calm} />
              <CompactMetric label={copy.access} value={selected.metrics.access} />
              <CompactMetric label={copy.family} value={selected.metrics.family} />
            </div>
            <div className="mt-5 grid gap-2">
              {[
                { icon: Clock3, label: copy.bestTime, value: selected.bestTime[language] },
                { icon: Navigation, label: copy.afterPlan, value: selected.afterPlan[language] },
                { icon: Users, label: copy.bestFor, value: selected.bestFor[language] },
                { icon: Sun, label: copy.avoidIf, value: selected.avoidIf[language] },
              ].map(({ icon: Icon, label, value }) => (
                <div key={`${label}`} className="grid grid-cols-[2rem_1fr] gap-3 border-t border-[color:var(--sand-deep)]/18 pt-3">
                  <span className="grid size-8 place-items-center bg-[color:var(--foam)] text-[color:var(--sea-deep)]">
                    <Icon size={15} aria-hidden="true" />
                  </span>
                  <p className="text-sm leading-6 text-[color:var(--muted-foreground)]">
                    <span className="font-bold text-[color:var(--ink)]">{label}:</span> {value}
                  </p>
                </div>
              ))}
            </div>
          </aside>
        </motion.div>

        <motion.div className="mt-7 border border-[color:var(--sand-deep)]/24 bg-[color:var(--paper-soft)] shadow-[0_14px_34px_rgba(73,52,31,0.06)]" variants={staggerContainer}>
          <div className="border-b border-[color:var(--sand-deep)]/22 px-4 py-3 sm:px-5">
            <EditorialLabel>{copy.index}</EditorialLabel>
          </div>
          {beaches.map((beach, index) => {
            const item = beachIndex[beach.id]
            const isSelected = beach.id === selectedBeachItem.id

            return (
              <motion.button
                key={beach.id}
                type="button"
                variants={fadeUp}
                onClick={() => onSelectBeach(beach.id)}
                data-active={isSelected}
                aria-pressed={isSelected}
                aria-label={`${copy.compare}: ${item.name[language]}`}
                className={`interactive-card grid w-full min-w-0 gap-4 border-b border-[color:var(--sand-deep)]/18 p-4 text-left last:border-b-0 sm:p-5 lg:grid-cols-[3rem_1.05fr_1.25fr_0.95fr] lg:items-center ${
                  isSelected ? 'bg-[color:var(--foam)]/62' : 'bg-transparent hover:bg-white/64'
                }`}
              >
                <span className="flex items-center gap-3 lg:block">
                  <span className="font-mono text-[0.72rem] font-bold text-[color:var(--sand-deep)]">{String(index + 1).padStart(2, '0')}</span>
                  {isSelected ? <BadgeCheck size={18} className="text-[color:var(--sea-deep)] lg:mt-2" aria-hidden="true" /> : <Footprints size={18} className="text-[color:var(--sea-deep)]/46 lg:mt-2" aria-hidden="true" />}
                </span>
                <span className="min-w-0">
                  <span className="block font-serif text-2xl leading-tight text-[color:var(--ink)]">{item.name[language]}</span>
                  <span className="mt-1 block font-mono text-[0.66rem] font-bold uppercase tracking-[0.13em] text-[color:var(--sea-deep)]/62">{item.area[language]}</span>
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold leading-6 text-[color:var(--sea-deep)]">{item.bestFor[language]}</span>
                  <span className="mt-2 flex flex-wrap gap-1.5">
                    {item.tags[language].map((tag) => (
                      <span key={tag} className="border border-[color:var(--sand-deep)]/18 bg-white/82 px-2 py-1 text-[0.7rem] font-bold text-[color:var(--muted-foreground)]">
                        {tag}
                      </span>
                    ))}
                  </span>
                </span>
                <span className="grid min-w-0 grid-cols-2 gap-2">
                  <CompactMetric label={copy.crowd} value={item.metrics.crowd} />
                  <CompactMetric label={copy.calm} value={item.metrics.calm} />
                  <CompactMetric label={copy.access} value={item.metrics.access} />
                  <CompactMetric label={copy.family} value={item.metrics.family} />
                </span>
              </motion.button>
            )
          })}
        </motion.div>
      </div>
    </MotionSection>
  )
}
