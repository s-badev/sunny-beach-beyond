import heroSmall from '../assets/optimized/hero-desktop-960.webp'
import heroLarge from '../assets/optimized/hero-desktop-1672.webp'
import beachSmall from '../assets/optimized/coast-beach-700.webp'
import beachLarge from '../assets/optimized/coast-beach-1200.webp'
import { areaMedia, type GuideMedia } from '../pages/guideMedia'
import type { CopyKey } from '../i18n/copy'
import type { DiscoverEntry } from '../lib/guideContent'
import { mediaManifest } from './mediaManifest.generated'
import { placeTypeVariants } from './placeTypes'
import { approvedAiIllustrationSlots, slotIdForEntry, type MediaKind } from './mediaSlots'
import type { MediaCredit } from './mediaTypes'

export type DiscoverMedia = GuideMedia & {
  altKey?: CopyKey
  alt?: { bg: string; en: string }
  kind: MediaKind
  rights: string
  locationStatus: 'unverified' | 'uploader identification' | 'owner declaration'
  credit?: MediaCredit
  variants?: { src: string; width: number; height: number }[]
}

function regional(media: GuideMedia, beach = true): DiscoverMedia {
  return { ...media, rights: 'unverified', locationStatus: 'unverified', kind: 'regional', altKey: beach ? 'discover.photoRegionalAlt' : 'discover.photoAreaAlt' }
}

export const discoverHero = { small: heroSmall, large: heroLarge, smallWidth: 960, width: 1672, height: 941 }
export const beachMedia: Record<string, DiscoverMedia> = {
  // These are regional sources, not verified photographs of the named stretches.
  'beach-central': regional(discoverHero),
  'beach-north': regional(areaMedia['sunny-beach']),
  'beach-south': regional({ small: beachSmall, large: beachLarge, smallWidth: 700, width: 1200, height: 900 }),
  'beach-elenite': regional(areaMedia.elenite),
}

export function mediaForEntry(entry: DiscoverEntry): DiscoverMedia | null {
  const slotId = slotIdForEntry(entry)
  // Use the generic sea-view bar illustration for the category, which is not a named venue.
  if (entry.id === 'night-cocktails') {
    const variants = placeTypeVariants('cocktail-bar')
    const first = variants[0]
    const last = variants.at(-1)
    if (first && last) return {
      small: first.src, large: last.src, smallWidth: first.width, width: last.width, height: last.height,
      altKey: 'plan.place.cocktail-bar.alt', kind: 'ai-generated', rights: 'owner-supplied',
      locationStatus: 'unverified', variants,
    }
  }
  const published = mediaManifest[slotId]
  const allowedAi = approvedAiIllustrationSlots.has(slotId)
  if (published && published.variants.length > 0 && (allowedAi || (published.kind !== 'ai-generated' && published.provenance?.aiOriginDeclaration !== 'found'))) {
    const first = published.variants[0]
    const last = published.variants[published.variants.length - 1]
    return { small: first.src, large: last.src, smallWidth: first.width, width: last.width, height: last.height,
      alt: published.alt, kind: published.kind, rights: published.license, locationStatus: 'owner declaration',
      credit: published.credit, variants: published.variants }
  }
  if (entry.view === 'beaches') return beachMedia[entry.id] ?? null
  if (entry.view === 'areas' && entry.areaId) return regional(areaMedia[entry.areaId], false)
  if (entry.id === 'place-north') return beachMedia['beach-north']
  if (entry.id === 'place-central') return beachMedia['beach-central']
  if (entry.id === 'place-nessebar') return regional(areaMedia.nessebar, false)
  if (entry.id === 'place-marina') return regional(areaMedia['sveti-vlas'], false)
  if (entry.id === 'place-elenite') return regional(areaMedia.elenite, false)
  return null
}
