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
import { mediaManifest } from '../data/mediaManifest.generated'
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

export function publishedPhoto(slot: string) {
  const { variants, alt } = mediaManifest[slot]
  const first = variants[0]
  const last = variants[variants.length - 1]
  return {
    small: first.src, smallWidth: first.width, large: last.src, width: last.width, height: last.height, alt,
    srcSet: variants.map(v => `${v.src} ${v.width}w`).join(', '),
  }
}

export const planHero = publishedPhoto('plan-hero')
export const meetHero = publishedPhoto('meet-hero')
