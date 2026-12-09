import type { MediaKind } from './mediaSlots'
export type MediaProvenance = {
  aiOriginDeclaration: 'found' | 'not-found' | 'unknown'; c2paPresent: boolean; signatureValidation: 'not-performed'
  sha256?: string; bytes?: number
  sourceSha256?: string; sourceBytes?: number; containerFormat?: string; width?: number; height?: number
  metadataBlocks?: { exif: boolean; xmp: boolean; icc: boolean; jumbfC2pa: boolean }
  signals?: { strong: string[]; weak: string[] }; observedAt?: string; reason?: string
}
export type MediaCredit = { title: string; author: string; license: string; licenseUrl: string; sourceUrl: string; checkedAt: string; changes: string }
export type ManifestPhoto = {
  slotId: string; file: string; kind: MediaKind; alt: { bg: string; en: string }; author: string; license: string; sourceUrl: string; changes: string; checkedAt: string
  verification: 'owner declaration; rights and exact location not independently verified' | 'owner statement; academic-demo partial rights; exact depiction not independently verified'
  rightsStatus?: 'partial'; sourcePlatform?: 'Pexels'; intendedScope?: 'academic demo'
  // Optional only for legacy records. Intake version2 requires complete provenance.
  intakeVersion?: 2; sourceSha256?: string; originalFile?: string; provenanceNote?: string; provenance?: MediaProvenance
  variants: { src: string; file: string; width: number; height: number }[]
  // Previous derivatives retained after an explicitly approved slot replacement.
  retainedVariants?: { file: string; width: number; height: number }[]
  credit?: MediaCredit
}
