import beachLarge from '../assets/optimized/coast-beach-1200.webp'
import beachSmall from '../assets/optimized/coast-beach-700.webp'
import dayLarge from '../assets/optimized/coast-day-1200.webp'
import daySmall from '../assets/optimized/coast-day-700.webp'
import eleniteLarge from '../assets/optimized/coast-elenite-1200.webp'
import eleniteSmall from '../assets/optimized/coast-elenite-640.webp'
import marinaLarge from '../assets/optimized/coast-marina-1300.webp'
import marinaSmall from '../assets/optimized/coast-marina-700.webp'
import nessebarLarge from '../assets/optimized/coast-nessebar-1500.webp'
import nessebarSmall from '../assets/optimized/coast-nessebar-700.webp'
import nightLarge from '../assets/optimized/coast-night-1300.webp'
import nightSmall from '../assets/optimized/coast-night-700.webp'
import type { AreaId, PlanRhythm } from '../lib/guideContent'

export type GuideMedia = {
  large: string
  small: string
  width: number
  height: number
  smallWidth: number
}

export const areaMedia: Record<AreaId, GuideMedia> = {
  'sunny-beach': { large: dayLarge, small: daySmall, width: 1200, height: 900, smallWidth: 700 },
  nessebar: { large: nessebarLarge, small: nessebarSmall, width: 1500, height: 643, smallWidth: 700 },
  'sveti-vlas': { large: marinaLarge, small: marinaSmall, width: 1300, height: 732, smallWidth: 700 },
  elenite: { large: eleniteLarge, small: eleniteSmall, width: 1200, height: 607, smallWidth: 640 },
}

export const rhythmMedia: Record<PlanRhythm, GuideMedia> = {
  beach: { large: beachLarge, small: beachSmall, width: 1200, height: 900, smallWidth: 700 },
  'old-town': areaMedia.nessebar,
  sunset: areaMedia['sveti-vlas'],
  night: { large: nightLarge, small: nightSmall, width: 1300, height: 732, smallWidth: 700 },
}
