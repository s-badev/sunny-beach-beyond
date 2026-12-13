import { placeTypeImages, placeTypeSrcSets, type PlaceType } from '../../data/placeTypes'
import { mediaManifest } from '../../data/mediaManifest.generated'
import { useCopy } from '../../i18n/useCopy'
import { IllustrationMarker } from '../ui/IllustrationMarker'
import '../ui/MediaSlot.css'

// Cards and details share the exact same published source, alt and kind.
export function PlanPlacePhoto({ place, sizes }: { place: PlaceType; sizes: string }) {
  const text = useCopy()
  const srcSet = placeTypeSrcSets[place]
  const slotId = `place-${place}`
  const kind = mediaManifest[slotId]?.kind
  return <span className="media-slot" data-slot-id={slotId} data-kind={kind} data-no-translate>
    <img src={placeTypeImages[place]} srcSet={srcSet} sizes={srcSet ? sizes : undefined}
      width={1200} height={800} alt={text(`plan.place.${place}.alt`)} loading="lazy" decoding="async" />
    <IllustrationMarker kind={kind} />
  </span>
}
