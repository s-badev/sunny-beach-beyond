import type { MediaKind } from '../data/mediaSlots'

export const hasIllustrationMarker = (kind?: MediaKind) => kind === 'ai-generated' || kind === 'illustrative'
