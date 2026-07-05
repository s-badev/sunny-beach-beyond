import { motion } from 'framer-motion'
import { Archive, BadgeCheck, Camera, Clock3, Layers, MapPinned, Stamp } from 'lucide-react'
import { useState } from 'react'
import archiveImage from '../../assets/section-backgrounds/sunny-beach-archive.png'
import modernCoastImage from '../../assets/section-backgrounds/sunny-beach-day-panorama.png'
import nightlifeImage from '../../assets/section-backgrounds/sunny-beach-nightlife.png'
import { archiveEntries } from '../../data/archive'
import { useLanguage } from '../../i18n/useLanguage'
import { EditorialDivider, EditorialLabel, FieldNoteCard, ImageCaption } from '../ui/Editorial'
import { fadeUp, MotionSection, staggerContainer } from '../ui/motion'
import { SectionBackground } from '../ui/SectionBackground'

type ArchiveMode = 'then' | 'now'

type LocalizedText = {
  en: string
  bg: string
}

type ArchiveStory = {
  title: LocalizedText
  subtitle: LocalizedText
  description: LocalizedText
  lens: LocalizedText
  changed: LocalizedText
  note: LocalizedText
  stamp: LocalizedText
  location: LocalizedText
  year: string
  image: string
}

const archiveStories: Record<string, ArchiveStory> = {
  'resort-begins-1958': {
    title: { en: 'The resort begins', bg: 'Курортът започва' },
    subtitle: { en: 'From empty sand to planned summer system.', bg: 'От празен пясък към планирана лятна система.' },
    description: {
      en: 'Sunny Beach starts as a designed seaside resort, organized around broad sand, hotels and the promise of a clear holiday routine.',
      bg: 'Слънчев бряг започва като планиран морски курорт, подреден около широк пясък, хотели и ясна ваканционна рутина.',
    },
    lens: { en: 'Planned resort / broad sand / state holiday logic', bg: 'Планиран курорт / широк пясък / логика на организирана почивка' },
    changed: { en: 'A quiet coastal edge becomes a holiday machine.', bg: 'Тих крайбрежен ръб става ваканционна машина.' },
    note: { en: 'The later chaos is built on top of a surprisingly clear first plan.', bg: 'По-късният хаос лежи върху изненадващо ясен първи план.' },
    stamp: { en: 'Foundation', bg: 'Основа' },
    location: { en: 'Sunny Beach / central sand', bg: 'Слънчев бряг / централен пясък' },
    year: '1958',
    image: archiveImage,
  },
  'postcards-state-holidays': {
    title: { en: 'Postcards & state holidays', bg: 'Картички и държавни почивки' },
    subtitle: { en: 'Sunny Beach becomes a familiar holiday image.', bg: 'Слънчев бряг става познат летен образ.' },
    description: {
      en: 'The resort becomes a memory format: printed scenes, family trips, repeated rituals and the coast as a promise people recognize.',
      bg: 'Курортът става формат на паметта: печатни сцени, семейни пътувания, повтарящи се ритуали и брегът като разпознаваемо обещание.',
    },
    lens: { en: 'Postcard color / family summer / repeated rituals', bg: 'Цвят на картичка / семейно лято / повтарящи се ритуали' },
    changed: { en: 'The coast becomes emotional infrastructure.', bg: 'Брегът става емоционална инфраструктура.' },
    note: { en: 'People remember the image before they remember the map.', bg: 'Хората помнят образа преди картата.' },
    stamp: { en: 'Postcard era', bg: 'Ера на картичките' },
    location: { en: 'Sunny Beach / promenade memory', bg: 'Слънчев бряг / спомен по алеята' },
    year: '1970s-1980s',
    image: archiveImage,
  },
  'construction-boom-nightlife': {
    title: { en: 'Construction boom & nightlife', bg: 'Строителен бум и нощен живот' },
    subtitle: { en: 'Private hotels and venues reshape the coast.', bg: 'Частни хотели и заведения променят брега.' },
    description: {
      en: 'After 2000, density, nightlife and private development change the scale of the resort and split summer into louder rhythms.',
      bg: 'След 2000 г. плътност, нощен живот и частно строителство променят мащаба на курорта и разделят лятото на по-шумни ритми.',
    },
    lens: { en: 'New density / club routes / competing zones', bg: 'Нова плътност / клубни маршрути / конкуриращи се зони' },
    changed: { en: 'The single resort image fractures into many summer maps.', bg: 'Единният курортен образ се разпада на много летни карти.' },
    note: { en: 'The coast does not simply grow; it changes tempo.', bg: 'Брегът не просто расте; той сменя темпо.' },
    stamp: { en: 'Expansion', bg: 'Разрастване' },
    location: { en: 'Sunny Beach / south and center', bg: 'Слънчев бряг / юг и център' },
    year: 'After 2000',
    image: nightlifeImage,
  },
  'today-sunny-beach-and-beyond': {
    title: { en: 'Sunny Beach & beyond', bg: 'Слънчев бряг и отвъд' },
    subtitle: { en: 'One coastline, several different summer maps.', bg: 'Една брегова линия, няколко летни карти.' },
    description: {
      en: 'Today the guide has to read several systems at once: party zones, family hotels, old Nessebar, marina evenings and quieter edges.',
      bg: 'Днес гидът трябва да чете няколко системи едновременно: парти зони, семейни хотели, стар Несебър, марина вечери и по-тихи краища.',
    },
    lens: { en: 'Layered coast / routes / timing / quieter edges', bg: 'Многослоен бряг / маршрути / време / по-тихи краища' },
    changed: { en: 'Sunny Beach becomes one chapter in a wider coast.', bg: 'Слънчев бряг става една глава от по-широк бряг.' },
    note: { en: 'The useful modern archive reads rhythms, not nostalgia alone.', bg: 'Полезният модерен архив чете ритми, не само носталгия.' },
    stamp: { en: 'Layered coast', bg: 'Многослоен бряг' },
    location: { en: 'Sunny Beach, Nessebar, Sveti Vlas, Elenite', bg: 'Слънчев бряг, Несебър, Свети Влас, Елените' },
    year: 'Today',
    image: modernCoastImage,
  },
}

const modeCopy: Record<ArchiveMode, { label: LocalizedText; title: LocalizedText; body: LocalizedText }> = {
  then: {
    label: { en: 'Then lens', bg: 'Тогава' },
    title: { en: 'Postcard summers and planned sand.', bg: 'Картичкови лета и планиран пясък.' },
    body: { en: 'Read the resort as a designed holiday image.', bg: 'Прочети курорта като планиран летен образ.' },
  },
  now: {
    label: { en: 'Now lens', bg: 'Сега' },
    title: { en: 'Layered coast, louder maps, quieter edges.', bg: 'Многослоен бряг, шумни карти, тихи краища.' },
    body: { en: 'Read the area as overlapping routes and rhythms.', bg: 'Прочети района като припокриващи се маршрути и ритми.' },
  },
}

export function ThenNow() {
  const { language } = useLanguage()
  const [archiveMode, setArchiveMode] = useState<ArchiveMode>('then')
  const [selectedArchiveId, setSelectedArchiveId] = useState(archiveEntries[0].id)
  const selectedStory = archiveStories[selectedArchiveId]
  const copy = {
    en: {
      section: 'Archive',
      title: 'Postcard museum for a changing coast.',
      intro: 'A warm paper chronicle of how Sunny Beach moved from planned resort and printed memory to a layered coastal system.',
      switch: 'Archive lens',
      selected: 'Selected artifact',
      postcards: 'Postcard wall',
      year: 'Year',
      location: 'Location',
      lens: 'Lens',
      changed: 'What changed',
      note: 'Field note',
      caption: 'Archive caption',
      quote: 'The coast is easier to understand when it is read as memory, rhythm and route at the same time.',
    },
    bg: {
      section: 'Архив',
      title: 'Музей от картички за променящ се бряг.',
      intro: 'Топъл хартиен летопис за това как Слънчев бряг се движи от планиран курорт и печатен спомен към многослойна крайбрежна система.',
      switch: 'Архивен прочит',
      selected: 'Избран артефакт',
      postcards: 'Стена с картички',
      year: 'Година',
      location: 'Локация',
      lens: 'Прочит',
      changed: 'Какво се промени',
      note: 'Полева бележка',
      caption: 'Архивен надпис',
      quote: 'Брегът се разбира по-лесно, когато се чете едновременно като памет, ритъм и маршрут.',
    },
  }[language]

  function chooseArchiveMode(mode: ArchiveMode) {
    setArchiveMode(mode)
    setSelectedArchiveId(mode === 'then' ? archiveEntries[0].id : archiveEntries[archiveEntries.length - 1].id)
  }

  return (
    <MotionSection id="archive" className="section-shell archive-page overflow-hidden">
      <SectionBackground
        image={archiveImage}
        position="center 46%"
        imageClassName="opacity-52 sepia-[0.2] saturate-[0.84] contrast-[1.02]"
        overlay="bg-[linear-gradient(180deg,rgba(255,248,232,0.66)_0%,rgba(255,251,241,0.54)_44%,rgba(244,235,213,0.68)_100%),linear-gradient(108deg,rgba(255,248,226,0.5),rgba(255,255,255,0.1)_50%,rgba(216,176,111,0.2))]"
      />
      <div className="grain absolute inset-0 opacity-20" aria-hidden="true" />
      <div className="section-inner">
        <motion.div className="grid gap-8 border-b border-[color:var(--sand-deep)]/26 pb-7 lg:grid-cols-[0.86fr_1fr] lg:items-end" variants={fadeUp}>
          <div>
            <EditorialLabel>{copy.section}</EditorialLabel>
            <h2 className="mt-3 text-balance font-serif text-4xl font-semibold leading-tight text-[color:var(--ink)] sm:text-5xl">{copy.title}</h2>
          </div>
          <p className="max-w-2xl text-pretty text-lg font-semibold leading-8 text-[color:var(--sea-deep)]/76 lg:justify-self-end">{copy.intro}</p>
        </motion.div>

        <motion.div className="mt-7 grid gap-5 xl:grid-cols-[0.8fr_1.2fr]" variants={fadeUp}>
          <aside className="border border-[color:var(--sand-deep)]/26 bg-[color:var(--paper-soft)]/90 p-5 shadow-[0_18px_46px_rgba(73,52,31,0.08)]">
            <EditorialLabel>{copy.switch}</EditorialLabel>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
              {(['then', 'now'] as const).map((mode) => {
                const isActive = archiveMode === mode
                const modeItem = modeCopy[mode]

                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => chooseArchiveMode(mode)}
                    aria-pressed={isActive}
                    className={`interactive-card min-w-0 border p-4 text-left ${
                      isActive
                        ? 'border-[color:var(--sea-deep)]/34 bg-[color:var(--foam)]/50'
                        : 'border-[color:var(--sand-deep)]/20 bg-white/82 hover:bg-white'
                    }`}
                  >
                    <span className="flex items-center justify-between gap-3">
                      <span className="font-mono text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[color:var(--sand-deep)]">{modeItem.label[language]}</span>
                      {isActive ? <BadgeCheck size={17} className="text-[color:var(--sea-deep)]" aria-hidden="true" /> : <Archive size={17} className="text-[color:var(--sea-deep)]/52" aria-hidden="true" />}
                    </span>
                    <span className="mt-3 block font-serif text-2xl leading-tight text-[color:var(--ink)]">{modeItem.title[language]}</span>
                    <span className="mt-2 block text-sm font-semibold leading-6 text-[color:var(--muted-foreground)]">{modeItem.body[language]}</span>
                  </button>
                )
              })}
            </div>
            <FieldNoteCard label={copy.note} className="mt-5 rounded-none">
              <p className="font-serif text-xl leading-7 text-[color:var(--ink)]">{copy.quote}</p>
            </FieldNoteCard>
          </aside>

          <article className="archive-paper border border-[color:var(--sand-deep)]/26 p-5 shadow-[0_16px_44px_rgba(73,52,31,0.08)] sm:p-6">
            <div className="grid gap-5 lg:grid-cols-[0.88fr_1.12fr]">
              <div className="relative min-h-[22rem] overflow-hidden border border-[color:var(--sand-deep)]/24 bg-[color:var(--sand)] p-3 shadow-[0_14px_32px_rgba(73,52,31,0.12)]">
                <img src={selectedStory.image} alt="" className="h-full min-h-[20rem] w-full object-cover sepia-[0.12] saturate-[0.88] contrast-[0.98]" />
                <div className="absolute inset-3 border border-white/32" aria-hidden="true" />
                <div className="absolute bottom-5 left-5 right-5">
                  <ImageCaption label={copy.caption} caption={`${selectedStory.year} / ${selectedStory.location[language]}`} tone="light" />
                </div>
              </div>

              <div className="border border-[color:var(--sand-deep)]/20 bg-[rgba(255,251,241,0.86)] p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-2 border border-[color:var(--sand-deep)]/24 bg-white/80 px-3 py-1 font-mono text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[color:var(--sea-deep)]">
                    <Clock3 size={13} aria-hidden="true" />
                    {selectedStory.year}
                  </span>
                  <span className="inline-flex items-center gap-2 border border-[color:var(--sand-deep)]/24 bg-[color:var(--paper)]/84 px-3 py-1 font-mono text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[color:var(--ink)]">
                    <Stamp size={13} aria-hidden="true" />
                    {selectedStory.stamp[language]}
                  </span>
                </div>
                <h3 className="mt-5 font-serif text-4xl leading-none text-[color:var(--ink)]">{selectedStory.title[language]}</h3>
                <p className="mt-3 text-lg font-semibold leading-7 text-[color:var(--sea-deep)]">{selectedStory.subtitle[language]}</p>
                <p className="mt-3 leading-7 text-[color:var(--muted-foreground)]">{selectedStory.description[language]}</p>
                <EditorialDivider />
                <div className="mt-5 grid gap-3">
                  {[
                    { icon: MapPinned, label: copy.location, value: selectedStory.location[language] },
                    { icon: Camera, label: copy.lens, value: selectedStory.lens[language] },
                    { icon: Layers, label: copy.changed, value: selectedStory.changed[language] },
                    { icon: Stamp, label: copy.note, value: selectedStory.note[language] },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label} className="grid grid-cols-[2rem_1fr] gap-3 border-t border-[color:var(--sand-deep)]/18 pt-3">
                      <span className="grid size-8 place-items-center bg-[color:var(--foam)] text-[color:var(--sea-deep)]">
                        <Icon size={15} aria-hidden="true" />
                      </span>
                      <p className="text-sm leading-6 text-[color:var(--muted-foreground)]">
                        <span className="font-bold text-[color:var(--ink)]">{label}:</span> {value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </article>
        </motion.div>

        <motion.div className="mt-6" variants={staggerContainer}>
          <EditorialLabel>{copy.postcards}</EditorialLabel>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {archiveEntries.map((entry, index) => {
              const story = archiveStories[entry.id]
              const isActive = entry.id === selectedArchiveId

              return (
                <motion.button
                  key={entry.id}
                  type="button"
                  variants={fadeUp}
                  onClick={() => setSelectedArchiveId(entry.id)}
                  aria-pressed={isActive}
                  data-active={isActive}
                  className={`interactive-card archive-museum-artifact min-w-0 border bg-[color:var(--paper-soft)] p-4 text-left ${
                    isActive ? 'border-[color:var(--sea-deep)]/38 ring-2 ring-[color:var(--sea-deep)]/10' : 'border-[color:var(--sand-deep)]/22 hover:border-[color:var(--sand-deep)]/42'
                  }`}
                  style={{ transform: `rotate(${index % 2 === 0 ? '-0.6deg' : '0.6deg'})` }}
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[color:var(--sand)]">
                    <img src={story.image} alt="" className="h-full w-full object-cover opacity-88 sepia-[0.1] saturate-[0.86]" loading="lazy" />
                    <span className="absolute left-3 top-3 border border-white/52 bg-[color:var(--paper-soft)]/88 px-2.5 py-1 font-mono text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[color:var(--sea-deep)]">
                      {story.year}
                    </span>
                  </div>
                  <h3 className="mt-3 font-serif text-2xl leading-tight text-[color:var(--ink)]">{story.title[language]}</h3>
                  <p className="mt-2 text-sm font-semibold leading-6 text-[color:var(--sea-deep)]">{story.location[language]}</p>
                  <p className="mt-2 text-sm leading-6 text-[color:var(--muted-foreground)]">{story.changed[language]}</p>
                </motion.button>
              )
            })}
          </div>
        </motion.div>
      </div>
    </MotionSection>
  )
}
