import { useState } from 'react'
import { useCopy } from '../../i18n/useCopy'
import { useLanguage } from '../../i18n/useLanguage'
import type { DiscoverMedia } from '../../data/discoverMedia'
import './MediaSlot.css'

type Props = { media: DiscoverMedia; slotId: string; sizes?: string }
type Failure = { source: string; attempt: 0 | 1 | 2 }

export function MediaSlot({ media, slotId, sizes = '(min-width: 1200px) 31vw, (min-width: 768px) 46vw, calc(100vw - 40px)' }: Props) {
  const { language } = useLanguage()
  const text = useCopy()
  const [failure, setFailure] = useState<Failure>({ source: '', attempt: 0 })
  const source = `${slotId}|${media.small}|${media.large}`
  const attempt = failure.source === source ? failure.attempt : 0
  const valid = !!(media.small && media.width > 0 && media.height > 0 &&
    (!media.variants || media.variants.length > 0 && media.variants.every(v => v.src && v.width > 0 && v.height > 0)))
  const unavailable = !valid || attempt === 2
  const alt = media.alt ? media.alt[language] : media.altKey ? text(media.altKey) : ''
  return <span className="media-slot" data-slot-id={slotId} data-kind={media?.kind} data-unavailable={unavailable ? 'true' : undefined} data-no-translate>
    {valid && !unavailable && <img key={`${source}|${attempt}`} src={media.small}
      srcSet={attempt === 0 ? media.variants ? media.variants.map(v => `${v.src} ${v.width}w`).join(', ') : `${media.small} ${media.smallWidth}w, ${media.large} ${media.width}w` : undefined}
      sizes={attempt === 0 ? sizes : undefined} width={media.width} height={media.height} alt={alt} loading="lazy" decoding="async"
      onError={event => {
        const failed = event.currentTarget.currentSrc
        const base = new URL(media.small, document.baseURI).href
        setFailure(previous => {
          const current = previous.source === source ? previous.attempt : 0
          return { source, attempt: current === 0 && failed !== base ? 1 : 2 }
        })
      }} />}
    {valid && !unavailable && (media.kind === 'illustrative' || media.kind === 'ai-generated') && (
      <span className="media-slot__kind">{text(media.kind === 'ai-generated' ? 'plan.placeBadge' : 'discover.photoIllustrative')}</span>
    )}
  </span>
}
