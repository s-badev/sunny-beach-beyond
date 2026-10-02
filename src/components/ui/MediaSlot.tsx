import { useAnimate } from 'framer-motion'
import { Martini, Landmark, Moon, Utensils, Waves } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useCopy } from '../../i18n/useCopy'
import { useLanguage } from '../../i18n/useLanguage'
import type { DiscoverMedia } from '../../data/discoverMedia'
import { useMotionPreference } from './useMotionPreference'
import './MediaSlot.css'

export type SlotSubject = 'beach' | 'place' | 'food' | 'night' | 'bar'
export function MediaSlot({ media, subject, slotId, placeholderIcon, sizes = '(min-width: 1200px) 31vw, (min-width: 768px) 46vw, calc(100vw - 40px)' }: { media: DiscoverMedia | null; subject: SlotSubject; slotId: string; placeholderIcon?: LucideIcon; sizes?: string }) {
  const [scope, animate] = useAnimate<HTMLSpanElement>()
  const motion = useMotionPreference()
  const { language } = useLanguage()
  const text = useCopy()
  const running = useRef<ReturnType<typeof animate> | null>(null)
  useEffect(() => { if (motion) running.current?.complete(); return () => { running.current?.complete() } }, [motion, media?.small])
  const Icon = placeholderIcon ?? { beach: Waves, place: Landmark, food: Utensils, night: Moon, bar: Martini }[subject]
  const alt = media?.alt ? media.alt[language] : media?.altKey ? text(media.altKey) : ''
  return <span ref={scope} className="media-slot" data-slot-id={slotId} data-kind={media?.kind} data-no-translate>
    <span className="media-slot__placeholder" aria-hidden="true"><Icon size={28} strokeWidth={1.5} /></span>
    {media && <img src={media.small} srcSet={media.variants ? media.variants.map(v => `${v.src} ${v.width}w`).join(', ') : `${media.small} ${media.smallWidth}w, ${media.large} ${media.width}w`}
      sizes={sizes} width={media.width} height={media.height} alt={alt} loading="lazy"
      onLoad={() => { running.current?.complete(); if (!motion) running.current = animate('img', { opacity: [0, 1] }, { duration: .22 }) }} />}
    {media?.kind === 'illustrative' && (media.namedVenue || slotId.startsWith('venue-') && !slotId.startsWith('venue-type-')) && <span className="media-slot__kind">{text('discover.photoIllustrative')}</span>}
  </span>
}
