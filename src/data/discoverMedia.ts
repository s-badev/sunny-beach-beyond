import heroSmall from '../assets/optimized/hero-desktop-960.webp'
import heroLarge from '../assets/optimized/hero-desktop-1672.webp'
import beachSmall from '../assets/optimized/coast-beach-700.webp'
import beachLarge from '../assets/optimized/coast-beach-1200.webp'
import vlasSmall from '../assets/optimized/beach-vlas-commons-600.webp'
import vlasLarge from '../assets/optimized/beach-vlas-commons-1200.webp'
import nessebarSmall from '../assets/optimized/beach-nessebar-commons-600.webp'
import nessebarLarge from '../assets/optimized/beach-nessebar-commons-1200.webp'
import { areaMedia, type GuideMedia } from '../pages/guideMedia'
import type { CopyKey } from '../i18n/copy'
import type { DiscoverEntry } from '../lib/guideContent'
import { mediaManifest } from './mediaManifest.generated'
import { slotIdForEntry, type MediaKind } from './mediaSlots'
import type { MediaCredit } from './mediaTypes'

export type DiscoverMedia = GuideMedia & {
  altKey?: CopyKey
  alt?: { bg: string; en: string }
  kind: MediaKind
  rights: string
  locationStatus: 'unverified' | 'uploader identification' | 'owner declaration'
  credit?: MediaCredit
  variants?: { src: string; width: number; height: number }[]
  namedVenue?: boolean
}

function regional(media: GuideMedia, beach = true): DiscoverMedia {
  return { ...media, rights: 'unverified', locationStatus: 'unverified', kind: 'regional', altKey: beach ? 'discover.photoRegionalAlt' : 'discover.photoAreaAlt' }
}

export const discoverHero = { small: heroSmall, large: heroLarge, smallWidth: 960, width: 1672, height: 941 }
const licenseUrl = 'https://creativecommons.org/licenses/by-sa/4.0/'
export const beachMedia: Record<string, DiscoverMedia> = {
  // These are THREE distinct regional sources, not verified photographs of the named stretches.
  'beach-central': regional(discoverHero),
  'beach-north': regional(areaMedia['sunny-beach']),
  'beach-south': regional({ small: beachSmall, large: beachLarge, smallWidth: 700, width: 1200, height: 900 }),
  'beach-elenite': regional(areaMedia.elenite),
  'beach-vlas': {
    small: vlasSmall, large: vlasLarge, smallWidth: 600, width: 1200, height: 800,
    altKey: 'discover.photoVlasAlt', kind: 'actual', locationStatus: 'uploader identification', rights: 'CC BY-SA 4.0',
    credit: { title: 'The beach in Sveti Vlas (04)', author: 'Андрей Романенко (Andrey Romanenko)', license: 'CC BY-SA 4.0', licenseUrl, sourceUrl: 'https://commons.wikimedia.org/wiki/File:The_beach_in_Sveti_Vlas_(04).jpg', checkedAt: '2026-10-01', changes: 'Crop x=0 y=216 w=2592 h=1728; resize to 600×400 / 1200×800; WebP conversion quality 0.82. Derivatives remain CC BY-SA 4.0.' },
  },
  'beach-nessebar': {
    small: nessebarSmall, large: nessebarLarge, smallWidth: 600, width: 1200, height: 800,
    altKey: 'discover.photoNessebarAlt', kind: 'actual', locationStatus: 'uploader identification', rights: 'CC BY-SA 4.0',
    credit: { title: 'South Beach u Nessebru u Bugarskoj', author: 'Jeca22', license: 'CC BY-SA 4.0', licenseUrl, sourceUrl: 'https://commons.wikimedia.org/wiki/File:South_Beach_u_Nessebru_u_Bugarskoj.jpg', checkedAt: '2026-10-01', changes: 'Crop x=0 y=2200 w=3468 h=2312; resize to 600×400 / 1200×800; WebP conversion quality 0.82. Derivatives remain CC BY-SA 4.0.' },
  },
}

export function mediaForEntry(entry: DiscoverEntry): DiscoverMedia | null {
  const published = mediaManifest[slotIdForEntry(entry)]
  if (published) {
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

export function subjectForEntry(entry: DiscoverEntry): 'beach' | 'place' | 'food' | 'night' | 'bar' {
  if (entry.id.includes('food')) return 'food'
  if (entry.id.includes('cocktail')) return 'bar'
  if (entry.view === 'night') return 'night'
  if (entry.view === 'beaches' || entry.id === 'place-north' || entry.id === 'place-central') return 'beach'
  return 'place'
}
