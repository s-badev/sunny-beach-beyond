import { Sparkles } from 'lucide-react'
import type { MediaKind } from '../../data/mediaSlots'
import { hasIllustrationMarker } from '../../lib/illustrationMarker'
import { useCopy } from '../../i18n/useCopy'
import './IllustrationMarker.css'

export function IllustrationMarker({ kind }: { kind?: MediaKind }) {
  const text = useCopy()
  if (!hasIllustrationMarker(kind)) return null
  return <span className="illustration-marker" role="img"
    aria-label={text(kind === 'ai-generated' ? 'media.aiMarker' : 'discover.photoIllustrative')}
    data-kind={kind} data-no-translate>
    <span className="illustration-marker__disc"><Sparkles size={14} aria-hidden="true" /></span>
  </span>
}
