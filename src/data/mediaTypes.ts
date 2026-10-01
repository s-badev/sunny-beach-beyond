import type { MediaKind } from './mediaSlots'
export type MediaCredit = { title: string; author: string; license: string; licenseUrl: string; sourceUrl: string; checkedAt: string; changes: string }
export type ManifestPhoto = {
  slotId: string; file: string; kind: MediaKind; alt: { bg: string; en: string }; author: string; license: string; sourceUrl: string; changes: string; checkedAt: string
  verification: 'owner declaration; rights and exact location not independently verified'
  variants: { src: string; file: string; width: number; height: number }[]; credit?: MediaCredit
}
