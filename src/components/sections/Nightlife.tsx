import { motion } from 'framer-motion'
import { BadgeCheck, Clock, Compass, Martini, Moon, Music, Navigation, Sparkles, Utensils, Waves, Zap, type LucideIcon } from 'lucide-react'
import nightlifeImage from '../../assets/section-backgrounds/sunny-beach-nightlife.png'
import { nightlife } from '../../data/nightlife'
import { useLanguage } from '../../i18n/useLanguage'
import type { NightlifeItem } from '../../types'
import { EditorialDivider, EditorialLabel, FieldNoteCard, RouteRibbon } from '../ui/Editorial'
import { fadeUp, MotionSection, staggerContainer } from '../ui/motion'
import { SectionBackground } from '../ui/SectionBackground'

type LocalizedText = {
  en: string
  bg: string
}

type NightPlan = {
  title: LocalizedText
  mood: LocalizedText
  bestFor: LocalizedText
  avoidIf: LocalizedText
  time: LocalizedText
  area: LocalizedText
  opening: LocalizedText
  warning: LocalizedText
  returnPlan: LocalizedText
  flow: {
    en: string[]
    bg: string[]
  }
  metrics: {
    energy: number
    crowd: number
    noise: number
    transport: number
  }
  tags: {
    en: string[]
    bg: string[]
  }
}

const nightlifeIcons: Record<string, LucideIcon> = {
  'beach-bars': Waves,
  'night-clubs': Music,
  'pool-parties': Zap,
  'live-music': Martini,
  'late-night-food': Utensils,
  'chill-cocktail-bars': Moon,
}

const nightPlans: Record<string, NightPlan> = {
  'beach-bars': {
    title: { en: 'Beach Bars', bg: 'Плажни барове' },
    mood: { en: 'Start warm, keep the exit simple', bg: 'Започни меко, остави изхода лесен' },
    bestFor: { en: 'sunset drinks, sand, music and a night that can stay flexible', bg: 'залезни напитки, пясък, музика и вечер, която може да остане гъвкава' },
    avoidIf: { en: 'you want a quiet conversation after the beach crowd arrives', bg: 'искаш тих разговор след пристигането на плажната тълпа' },
    time: { en: 'Sunset to late evening', bg: 'Залез до късна вечер' },
    area: { en: 'Central and south Sunny Beach', bg: 'Централен и южен Слънчев бряг' },
    opening: { en: 'A coastal warmup before the loudest part of the resort takes over.', bg: 'Крайбрежно загряване преди най-шумната част на курорта.' },
    warning: { en: 'Decide early whether this stays a beach-bar night or becomes a louder south-side route.', bg: 'Реши рано дали това остава плажен бар или става по-шумен южен маршрут.' },
    returnPlan: { en: 'Walk if you stay central; taxi if your hotel sits outside the strip.', bg: 'Върви пеша, ако си централно; такси, ако хотелът е извън алеята.' },
    flow: { en: ['Sunset drink', 'Beach bar cluster', 'Choose quiet or loud', 'Walk or taxi back'], bg: ['Напитка по залез', 'Група плажни барове', 'Тихо или шумно', 'Пеша или такси'] },
    metrics: { energy: 72, crowd: 70, noise: 70, transport: 52 },
    tags: { en: ['sand', 'drinks', 'music'], bg: ['пясък', 'напитки', 'музика'] },
  },
  'night-clubs': {
    title: { en: 'Night Clubs', bg: 'Нощни клубове' },
    mood: { en: 'Start calm, end loud', bg: 'Започни спокойно, завърши шумно' },
    bestFor: { en: 'groups who want the full-volume Sunny Beach night', bg: 'групи, които искат най-силния нощен ритъм на Слънчев бряг' },
    avoidIf: { en: 'you need a low-noise evening or an early morning plan', bg: 'имаш нужда от тиха вечер или ранен план сутринта' },
    time: { en: 'After midnight', bg: 'След полунощ' },
    area: { en: 'Central strip and south-side club zones', bg: 'Централна алея и южни клубни зони' },
    opening: { en: 'Treat the club zone as the peak, not the first stop.', bg: 'Приеми клубната зона като пик, не като първа спирка.' },
    warning: { en: 'Set the return before midnight. After that, decisions get slower.', bg: 'Уреди връщането преди полунощ. След това решенията се бавят.' },
    returnPlan: { en: 'End near food, water and the route home.', bg: 'Завърши близо до храна, вода и пътя към хотела.' },
    flow: { en: ['Dinner first', 'Main strip warmup', 'Club zone peak', 'Food and route home'], bg: ['Първо вечеря', 'Загряване на алеята', 'Пик в клубната зона', 'Храна и прибиране'] },
    metrics: { energy: 96, crowd: 90, noise: 94, transport: 76 },
    tags: { en: ['clubs', 'dancing', 'late'], bg: ['клубове', 'танци', 'късно'] },
  },
  'pool-parties': {
    title: { en: 'Pool Parties', bg: 'Басейн партита' },
    mood: { en: 'Day party, then reset', bg: 'Дневно парти, после пауза' },
    bestFor: { en: 'groups who want party energy before club hours', bg: 'групи, които искат парти енергия преди клубните часове' },
    avoidIf: { en: 'sun, crowds and loud daytime music drain the group quickly', bg: 'слънце, тълпи и силна дневна музика изморяват групата бързо' },
    time: { en: 'Afternoon to early evening', bg: 'Следобед до ранна вечер' },
    area: { en: 'Sunny Beach hotel and party zones', bg: 'Хотелски и парти зони в Слънчев бряг' },
    opening: { en: 'A bridge between beach day and night plan, not a full plan by itself.', bg: 'Мост между плажен ден и нощен план, не цял план сам по себе си.' },
    warning: { en: 'Build in water, food and a pause before deciding on the night.', bg: 'Включи вода, храна и пауза преди решението за вечерта.' },
    returnPlan: { en: 'Keep dinner close before adding another transfer.', bg: 'Дръж вечерята наблизо преди още един трансфер.' },
    flow: { en: ['Afternoon event', 'Hydrate', 'Simple dinner', 'Continue or call it'], bg: ['Следобедно събитие', 'Вода и пауза', 'Лесна вечеря', 'Продължи или спри'] },
    metrics: { energy: 84, crowd: 74, noise: 78, transport: 58 },
    tags: { en: ['day party', 'groups', 'summer'], bg: ['дневно парти', 'групи', 'лято'] },
  },
  'live-music': {
    title: { en: 'Live Music', bg: 'Жива музика' },
    mood: { en: 'Atmosphere without club pressure', bg: 'Атмосфера без клубен натиск' },
    bestFor: { en: 'dinner, music and a human-scale evening', bg: 'вечеря, музика и вечер в човешки мащаб' },
    avoidIf: { en: 'the group expects a guaranteed late-night peak', bg: 'групата очаква сигурен късен пик' },
    time: { en: 'Evening', bg: 'Вечер' },
    area: { en: 'Central Sunny Beach, Nessebar or Sveti Vlas terraces', bg: 'Централен Слънчев бряг, Несебър или тераси в Свети Влас' },
    opening: { en: 'Pick one area first, then let the music anchor the evening.', bg: 'Избери първо зона, после остави музиката да държи вечерта.' },
    warning: { en: 'Do not chase venues across the coast if the plan is relaxed.', bg: 'Не гони заведения по целия бряг, ако планът е спокоен.' },
    returnPlan: { en: 'A short walk back protects the slower mood.', bg: 'Кратка разходка обратно пази по-бавния ритъм.' },
    flow: { en: ['Dinner', 'Live terrace', 'Short walk', 'Quiet finish'], bg: ['Вечеря', 'Тераса с музика', 'Кратка разходка', 'Тих финал'] },
    metrics: { energy: 52, crowd: 46, noise: 48, transport: 42 },
    tags: { en: ['music', 'terrace', 'dinner'], bg: ['музика', 'тераса', 'вечеря'] },
  },
  'late-night-food': {
    title: { en: 'Late Night Food', bg: 'Късна храна' },
    mood: { en: 'The practical reset', bg: 'Практичното нулиране' },
    bestFor: { en: 'food, water, regrouping and a safer end to the night', bg: 'храна, вода, събиране на групата и по-сигурен край' },
    avoidIf: { en: 'you are already far from the main pedestrian routes', bg: 'вече си далеч от основните пешеходни маршрути' },
    time: { en: 'Late night', bg: 'Късно през нощта' },
    area: { en: 'Main resort center and busy pedestrian areas', bg: 'Главен курортен център и оживени пешеходни зони' },
    opening: { en: 'Not glamorous, but often the smartest final stop.', bg: 'Не е бляскаво, но често е най-умната последна спирка.' },
    warning: { en: 'Quiet edges may not have useful late food.', bg: 'Тихите краища може да нямат полезна късна храна.' },
    returnPlan: { en: 'Use food as the regroup point, then go home directly.', bg: 'Използвай храната като сборен пункт, после директно към хотела.' },
    flow: { en: ['Exit venue', 'Food and water', 'Regroup', 'Direct route back'], bg: ['Изход от заведението', 'Храна и вода', 'Събиране', 'Директно прибиране'] },
    metrics: { energy: 36, crowd: 64, noise: 42, transport: 46 },
    tags: { en: ['snacks', 'after clubs', 'useful'], bg: ['снакс', 'след клубове', 'полезно'] },
  },
  'chill-cocktail-bars': {
    title: { en: 'Chill Cocktail Bars', bg: 'Спокойни коктейл барове' },
    mood: { en: 'View, conversation, quiet return', bg: 'Гледка, разговор, тихо прибиране' },
    bestFor: { en: 'marina views, polished drinks and a slower evening', bg: 'марина гледки, по-подредени напитки и по-бавна вечер' },
    avoidIf: { en: 'the group wants club momentum after every drink', bg: 'групата иска клубна инерция след всяка напитка' },
    time: { en: 'Sunset to evening', bg: 'Залез до вечер' },
    area: { en: 'Sveti Vlas marina or quieter hotel zones', bg: 'Марина Свети Влас или по-тихи хотелски зони' },
    opening: { en: 'Let the view set the pace and keep the night intentional.', bg: 'Остави гледката да зададе темпото и дръж вечерта осъзната.' },
    warning: { en: 'Check the return before the last drink.', bg: 'Провери връщането преди последната напитка.' },
    returnPlan: { en: 'Return before transport becomes the problem.', bg: 'Прибери се преди транспортът да стане проблем.' },
    flow: { en: ['Marina walk', 'Cocktails', 'Conversation', 'Quiet return'], bg: ['Разходка на марината', 'Коктейли', 'Разговор', 'Тихо прибиране'] },
    metrics: { energy: 34, crowd: 38, noise: 26, transport: 62 },
    tags: { en: ['cocktails', 'views', 'calm'], bg: ['коктейли', 'гледки', 'спокойно'] },
  },
}

type NightlifeProps = {
  selectedNightlife: string
  onSelectNightlife: (nightlifeId: string) => void
}

function MiniMetric({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[0.62rem] font-bold uppercase tracking-[0.12em] text-white/54">{label}</span>
        <span className="font-mono text-[0.62rem] font-bold text-white/82">{value}</span>
      </div>
      <div className="mt-1 h-1 overflow-hidden bg-white/12">
        <span className="block h-full bg-[color:var(--turquoise)]" style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}

function NightlifeCard({
  item,
  plan,
  isSelected,
  metricLabels,
  onSelect,
}: {
  item: NightlifeItem
  plan: NightPlan
  isSelected: boolean
  metricLabels: { energy: string; crowd: string; noise: string; transport: string }
  onSelect: () => void
}) {
  const { language } = useLanguage()
  const Icon = nightlifeIcons[item.id] ?? Music

  return (
    <motion.button
      type="button"
      variants={fadeUp}
      onClick={onSelect}
      data-active={isSelected}
      aria-pressed={isSelected}
      aria-label={`${language === 'bg' ? 'Избери' : 'Select'} ${plan.title[language]}`}
      className={`interactive-card grid min-w-0 gap-4 border-b border-white/12 p-5 text-left last:border-b-0 lg:grid-cols-[3rem_0.9fr_1.2fr_0.9fr] lg:items-center ${
        isSelected ? 'bg-white/13' : 'bg-white/[0.055] hover:bg-white/9'
      }`}
    >
      <span className="flex items-center gap-3 lg:block">
        <span className={`grid size-9 place-items-center border ${isSelected ? 'border-[color:var(--coral)] bg-[color:var(--coral)] text-white' : 'border-white/14 bg-white/8 text-[color:var(--coral-soft)]'}`}>
          {isSelected ? <BadgeCheck size={17} aria-hidden="true" /> : <Icon size={17} aria-hidden="true" />}
        </span>
      </span>
      <span className="min-w-0">
        <span className="block font-serif text-2xl leading-tight text-white">{plan.title[language]}</span>
        <span className="mt-1 block font-mono text-[0.66rem] font-bold uppercase tracking-[0.13em] text-[color:var(--coral-soft)]/68">{plan.time[language]}</span>
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-bold leading-6 text-white/86">{plan.bestFor[language]}</span>
        <span className="mt-2 flex flex-wrap gap-1.5">
          {plan.tags[language].map((tag) => (
            <span key={tag} className="border border-white/10 bg-white/8 px-2 py-1 text-[0.7rem] font-bold text-white/66">
              {tag}
            </span>
          ))}
        </span>
      </span>
      <span className="grid min-w-0 grid-cols-2 gap-2">
        <MiniMetric label={metricLabels.energy} value={plan.metrics.energy} />
        <MiniMetric label={metricLabels.crowd} value={plan.metrics.crowd} />
        <MiniMetric label={metricLabels.noise} value={plan.metrics.noise} />
        <MiniMetric label={metricLabels.transport} value={plan.metrics.transport} />
      </span>
    </motion.button>
  )
}

export function Nightlife({ selectedNightlife, onSelectNightlife }: NightlifeProps) {
  const { language } = useLanguage()
  const selectedItem = nightlife.find((item) => item.id === selectedNightlife) ?? nightlife[0]
  const selectedPlan = nightPlans[selectedItem.id]
  const copy = {
    en: {
      section: 'Nightlife',
      title: 'Nocturnal Shift: start calm, end with intention.',
      intro: 'A dark editorial guide for choosing the evening by mood, time, noise, crowd pressure and the route home.',
      selected: 'Selected evening',
      venueIndex: 'Venue index',
      route: 'Route ribbon',
      bestFor: 'Best for',
      avoidIf: 'Avoid if',
      time: 'Best time',
      area: 'Area',
      returnPlan: 'Return plan',
      warning: 'Local warning',
      energy: 'Energy',
      crowd: 'Crowd',
      noise: 'Noise',
      transport: 'Return',
    },
    bg: {
      section: 'Нощен живот',
      title: 'Нощна смяна: започни спокойно, завърши осъзнато.',
      intro: 'Тъмен редакторски гид за избор на вечер според настроение, време, шум, тълпи и път обратно.',
      selected: 'Избрана вечер',
      venueIndex: 'Индекс на вечерта',
      route: 'Лента на маршрута',
      bestFor: 'Най-добро за',
      avoidIf: 'Избягвай ако',
      time: 'Най-добро време',
      area: 'Зона',
      returnPlan: 'План за връщане',
      warning: 'Локално предупреждение',
      energy: 'Енергия',
      crowd: 'Тълпи',
      noise: 'Шум',
      transport: 'Връщане',
    },
  }[language]

  return (
    <MotionSection id="nightlife" className="section-shell overflow-hidden bg-[linear-gradient(150deg,#03111f_0%,#071a2d_58%,#082c46_100%)] text-white">
      <SectionBackground
        image={nightlifeImage}
        position="center 46%"
        imageClassName="opacity-74 saturate-[0.96] contrast-[1.02]"
        overlay="bg-[linear-gradient(180deg,rgba(3,17,31,0.76)_0%,rgba(3,17,31,0.56)_45%,rgba(3,17,31,0.86)_100%),linear-gradient(110deg,rgba(3,17,31,0.88),rgba(7,26,45,0.42)_50%,rgba(3,17,31,0.8))]"
      />
      <div className="grain absolute inset-0 opacity-10" aria-hidden="true" />
      <div className="section-inner">
        <motion.div className="grid gap-8 border-b border-white/14 pb-7 lg:grid-cols-[0.8fr_1fr] lg:items-end" variants={fadeUp}>
          <div>
            <EditorialLabel tone="dark">{copy.section}</EditorialLabel>
            <h2 className="mt-3 text-balance font-serif text-4xl font-semibold leading-tight sm:text-5xl">{copy.title}</h2>
          </div>
          <p className="max-w-2xl text-pretty text-lg font-semibold leading-8 text-white/74 lg:justify-self-end">{copy.intro}</p>
        </motion.div>

        <motion.div className="mt-7 grid gap-5 xl:grid-cols-[1fr_0.85fr]" variants={fadeUp}>
          <article className="border border-white/14 bg-[#071a2d]/78 p-5 shadow-[0_18px_54px_rgba(0,0,0,0.22)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <EditorialLabel tone="dark">{copy.selected}</EditorialLabel>
              <span className="bg-[color:var(--coral-soft)] px-3 py-1.5 font-mono text-[0.66rem] font-bold uppercase tracking-[0.13em] text-[color:var(--night)]">{selectedPlan.time[language]}</span>
            </div>
            <h3 className="mt-5 max-w-3xl font-serif text-4xl leading-none text-white sm:text-6xl">{selectedPlan.title[language]}</h3>
            <p className="mt-4 max-w-2xl text-lg font-semibold leading-8 text-[color:var(--coral-soft)]">{selectedPlan.mood[language]}</p>
            <p className="mt-3 max-w-3xl leading-7 text-white/72">{selectedPlan.opening[language]}</p>

            <div className="mt-6">
              <EditorialLabel tone="dark">{copy.route}</EditorialLabel>
              <div className="mt-3">
                <RouteRibbon steps={selectedPlan.flow[language]} tone="dark" />
              </div>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-2">
              <FieldNoteCard label={copy.bestFor} tone="dark" className="rounded-none">
                <p className="text-sm font-bold leading-6 text-white">{selectedPlan.bestFor[language]}</p>
              </FieldNoteCard>
              <FieldNoteCard label={copy.avoidIf} tone="dark" className="rounded-none border-[color:var(--coral)]/28 bg-[color:var(--coral)]/10">
                <p className="text-sm font-bold leading-6 text-white">{selectedPlan.avoidIf[language]}</p>
              </FieldNoteCard>
            </div>
          </article>

          <aside className="border border-white/14 bg-[color:var(--night)]/72 p-5 sm:p-6">
            <EditorialLabel tone="dark">{copy.warning}</EditorialLabel>
            <p className="mt-3 font-serif text-2xl leading-tight text-white">{selectedPlan.warning[language]}</p>
            <EditorialDivider tone="dark" />
            <div className="mt-5 grid gap-3">
              {[
                { icon: Clock, label: copy.time, value: selectedPlan.time[language] },
                { icon: Compass, label: copy.area, value: selectedPlan.area[language] },
                { icon: Sparkles, label: copy.bestFor, value: selectedPlan.bestFor[language] },
                { icon: Navigation, label: copy.returnPlan, value: selectedPlan.returnPlan[language] },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="grid grid-cols-[2rem_1fr] gap-3 border-t border-white/10 pt-3">
                  <span className="grid size-8 place-items-center bg-white/8 text-[color:var(--coral-soft)]">
                    <Icon size={15} aria-hidden="true" />
                  </span>
                  <p className="text-sm leading-6 text-white/72">
                    <span className="font-bold text-white">{label}:</span> {value}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <MiniMetric label={copy.energy} value={selectedPlan.metrics.energy} />
              <MiniMetric label={copy.crowd} value={selectedPlan.metrics.crowd} />
              <MiniMetric label={copy.noise} value={selectedPlan.metrics.noise} />
              <MiniMetric label={copy.transport} value={selectedPlan.metrics.transport} />
            </div>
          </aside>
        </motion.div>

        <motion.div className="mt-6 border border-white/14 bg-[color:var(--night)]/62 shadow-[0_18px_54px_rgba(0,0,0,0.22)]" variants={staggerContainer}>
          <div className="border-b border-white/12 px-4 py-3 sm:px-5">
            <EditorialLabel tone="dark">{copy.venueIndex}</EditorialLabel>
          </div>
          {nightlife.map((item) => (
            <NightlifeCard
              key={item.id}
              item={item}
              plan={nightPlans[item.id]}
              isSelected={selectedItem.id === item.id}
              metricLabels={{
                energy: copy.energy,
                crowd: copy.crowd,
                noise: copy.noise,
                transport: copy.transport,
              }}
              onSelect={() => onSelectNightlife(item.id)}
            />
          ))}
        </motion.div>
      </div>
    </MotionSection>
  )
}
