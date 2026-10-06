import { carryEdges, readEdge, type Edge } from './softEdge'

type Box = { left: number; top: number; width: number; height: number }
export type CompactPhotoOrigin = { image: HTMLImageElement; box: Box; src: string; slot: string; scale: number; position: string; edge?: Edge | null }

// Read the actual rendered crop before the native dialog makes the card inert.
export function captureCompactPhoto(card: HTMLElement | null, behindDialog = false): CompactPhotoOrigin | null {
  const image = card?.querySelector<HTMLImageElement>('.media-slot > img')
  const slot = image?.closest<HTMLElement>('.media-slot')
  if (!card || !image?.complete || !image.naturalWidth || !slot) return null
  const box = slot.getBoundingClientRect()
  if (box.width <= 0 || box.height <= 0 || box.left < 0 || box.top < 0 || box.right > innerWidth || box.bottom > innerHeight) return null
  if (behindDialog && box.top < (document.querySelector('.coast-nav')?.getBoundingClientRect().bottom ?? 0)) return null
  if (!behindDialog && ![[box.left + 2, box.top + 2], [box.right - 2, box.bottom - 2]].every(([x, y]) => card.contains(document.elementFromPoint(x, y)))) return null
  const style = getComputedStyle(image)
  const matrix = new DOMMatrixReadOnly(style.transform)
  if (matrix.b || matrix.c || Math.abs(matrix.a - matrix.d) > .001) return null
  return { image, box, src: image.currentSrc, slot: slot.dataset.slotId ?? '', scale: matrix.a, position: style.objectPosition, edge: readEdge(slot) }
}

function compactParts(dialog: HTMLDialogElement) {
  return {
    panel: dialog.querySelector<HTMLElement>('.discover-dialog__panel'),
    backdrop: dialog.querySelector<HTMLElement>('.discover-dialog__backdrop'),
    content: dialog.querySelector<HTMLElement>('.discover-dialog__content'),
    slot: dialog.querySelector<HTMLElement>('.discover-dialog__media .media-slot'),
    title: dialog.querySelector<HTMLElement>('#discover-dialog-title'),
    copy: dialog.querySelector<HTMLElement>('.discover-dialog__copy'),
  }
}

function flightLayer(src: string, position: string) {
  const flight = document.createElement('div')
  flight.className = 'discover-dialog__compact-flight'
  flight.setAttribute('aria-hidden', 'true')
  const image = new Image()
  image.src = src
  image.alt = ''
  image.draggable = false
  image.style.objectPosition = position
  flight.append(image)
  return flight
}

// Cards are square-cornered; the dialog photo is clipped by the panel's rounded corners.
function clipRadius(box: DOMRect, clip: HTMLElement) {
  const outer = clip.getBoundingClientRect()
  const style = getComputedStyle(clip)
  const near = (a: number, b: number) => Math.abs(a - b) < 1
  const top = near(box.top, outer.top), bottom = near(box.bottom, outer.bottom), left = near(box.left, outer.left), right = near(box.right, outer.right)
  return ([[top && left, style.borderTopLeftRadius], [top && right, style.borderTopRightRadius], [bottom && right, style.borderBottomRightRadius], [bottom && left, style.borderBottomLeftRadius]] as const)
    .map(([edge, radius]) => edge ? radius : '0px').join(' ')
}

function flightFrames(from: Box, to: Box, root: DOMRect, fromRadius: string, toRadius: string) {
  const frame = (box: Box, borderRadius: string) => ({ left: `${box.left - root.left}px`, top: `${box.top - root.top}px`, width: `${box.width}px`, height: `${box.height}px`, borderRadius })
  return [frame(from, fromRadius), frame(to, toRadius)]
}

// Paint the already-loaded card photo, with the same crop, in the destination slot
// until the dialog's own image has decoded, so no placeholder is exposed beneath the flight.
function standIn(slot: HTMLElement, origin: CompactPhotoOrigin) {
  slot.style.setProperty('--compact-stand-in', `url(${JSON.stringify(origin.src)})`)
  slot.style.setProperty('--compact-stand-in-position', origin.position)
  slot.dataset.compactStandIn = ''
  let released = false
  return () => {
    if (released) return
    released = true
    delete slot.dataset.compactStandIn
    slot.style.removeProperty('--compact-stand-in')
    slot.style.removeProperty('--compact-stand-in-position')
  }
}

export function openCompactDetail(dialog: HTMLDialogElement, origin: CompactPhotoOrigin | null): () => void {
  const { panel, backdrop, slot, title, copy } = compactParts(dialog)
  if (!panel || !backdrop || !slot || !title || !copy) return () => {}
  const animations: Animation[] = []
  let flight: HTMLElement | null = null
  let done = false
  let release: (() => void) | null = null
  const viewport = () => [innerWidth, innerHeight, window.visualViewport?.width, window.visualViewport?.height, window.visualViewport?.scale].join('|')
  const openingViewport = viewport()
  const finish = () => {
    if (done) return
    done = true
    animations.forEach(animation => animation.cancel())
    flight?.remove()
    delete dialog.dataset.compactOpening
    window.removeEventListener('resize', onResize)
    window.visualViewport?.removeEventListener('resize', onResize)
  }
  const cancel = () => { finish(); release?.() }
  const onResize = () => { if (viewport() !== openingViewport) finish() }
  const run = (element: Element, id: string, frames: Keyframe[], duration: number, delay = 0) => {
    const animation = element.animate(frames, { duration, delay, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'both' })
    animation.id = id
    animations.push(animation)
  }
  try {
    const photo = slot.querySelector<HTMLImageElement>('img')
    // The destination may still be loading: the stand-in keeps the card photo there meanwhile.
    const travel = !!(origin && origin.image.isConnected && origin.image.complete && origin.image.naturalWidth && origin.slot === slot.dataset.slotId && photo)
    dialog.dataset.compactOpening = travel ? 'travel' : 'reveal'
    run(backdrop, 'compact-backdrop', [{ opacity: 0 }, { opacity: 1 }], 180)
    const surface = getComputedStyle(panel).backgroundColor
    run(panel, 'compact-surface', [{ backgroundColor: `color-mix(in srgb, ${surface} 85%, transparent)` }, { backgroundColor: surface }], 260)
    run(copy, 'compact-copy', [{ opacity: .65 }, { opacity: 1 }], 260)
    run(title, 'compact-title', [{ opacity: .3, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], 260)
    if (travel && origin && photo) {
      const end = slot.getBoundingClientRect()
      release = standIn(slot, origin)
      flight = flightLayer(origin.src, origin.position)
      dialog.append(flight)
      run(flight, 'compact-photo-travel', flightFrames(origin.box, end, dialog.getBoundingClientRect(), '0px', clipRadius(end, panel)), 500)
      // The card's soft edge dissolves while the detail photo's soft foot forms.
      const edgeFrames = carryEdges(flight, origin.edge, readEdge(slot))
      if (edgeFrames) run(flight, 'compact-photo-edge', edgeFrames, 500)
      if (Math.abs(origin.scale - 1) > .001) run(flight.firstElementChild!, 'compact-photo-crop', [{ transform: `scale(${origin.scale})` }, { transform: 'none' }], 500)
      // Fade only after arrival, over an identical crop that is already visible beneath.
      run(flight, 'compact-photo-handoff', [{ opacity: 1 }, { opacity: 0 }], 80, 500)
    } else run(slot, 'compact-photo-reveal', [{ opacity: .7, clipPath: 'inset(0 0 12% 0)' }, { opacity: 1, clipPath: 'inset(0)' }], 320)
    window.addEventListener('resize', onResize, { passive: true })
    window.visualViewport?.addEventListener('resize', onResize, { passive: true })
    const complete = () => {
      finish()
      // A failed load falls back to the slot's placeholder; a cancelled opening has already released.
      if (release && photo) photo.decode().then(release, release)
    }
    void Promise.all(animations.map(animation => animation.finished)).then(complete, complete)
  } catch { cancel() }
  return cancel
}

export function closeCompactDetail(dialog: HTMLDialogElement, card: HTMLElement | null, onComplete: () => void): () => void {
  const { panel, backdrop, content, slot } = compactParts(dialog)
  if (!panel || !backdrop || !content || !slot) { onComplete(); return () => {} }
  const animations: Animation[] = []
  let flight: HTMLElement | null = null
  let done = false
  const viewport = () => [innerWidth, innerHeight, window.visualViewport?.width, window.visualViewport?.height, window.visualViewport?.scale].join('|')
  const closingViewport = viewport()
  const finish = (complete: boolean) => {
    if (done) return
    done = true
    animations.forEach(animation => animation.cancel())
    flight?.remove()
    delete dialog.dataset.compactClosing
    window.removeEventListener('resize', onResize)
    window.visualViewport?.removeEventListener('resize', onResize)
    if (complete) onComplete()
  }
  const onResize = () => { if (viewport() !== closingViewport) finish(true) }
  const run = (element: Element, id: string, frames: Keyframe[], duration: number) => {
    const animation = element.animate(frames, { duration, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'both' })
    animation.id = id
    animations.push(animation)
  }
  try {
    // The card may have been paused during its entrance. Finish its own movement
    // before measuring the return target; the dialog still covers the page.
    card?.getAnimations().filter(animation => animation.effect instanceof KeyframeEffect && animation.effect.target === card).forEach(animation => animation.cancel())
    const source = captureCompactPhoto(card, true)
    const photo = slot.querySelector<HTMLImageElement>('img')
    const start = slot.getBoundingClientRect()
    const shown = content.getBoundingClientRect()
    // A photo scrolled partly out of the dialog would protrude from its clip while returning.
    const travel = !!(source && photo?.complete && photo.naturalWidth && source.slot === slot.dataset.slotId && start.top >= shown.top - 1 && start.bottom <= shown.bottom + 1)
    dialog.dataset.compactClosing = travel ? 'travel' : 'fade'
    run(backdrop, 'compact-backdrop-out', [{ opacity: 1 }, { opacity: 0 }], travel ? 320 : 180)
    run(panel, 'compact-panel-out', [{ opacity: 1 }, { opacity: 0 }], travel ? 300 : 180)
    // The card photo stays visible behind the backdrop; the flight lands on its identical crop.
    if (travel && source && photo) {
      flight = flightLayer(photo.currentSrc, getComputedStyle(photo).objectPosition)
      dialog.append(flight)
      run(flight, 'compact-photo-return', flightFrames(start, source.box, dialog.getBoundingClientRect(), clipRadius(start, panel), '0px'), 320)
      const edgeFrames = carryEdges(flight, readEdge(slot), source.edge)
      if (edgeFrames) run(flight, 'compact-photo-return-edge', edgeFrames, 320)
      if (Math.abs(source.scale - 1) > .001) run(flight.firstElementChild!, 'compact-photo-return-crop', [{ transform: 'none' }, { transform: `scale(${source.scale})` }], 320)
    }
    window.addEventListener('resize', onResize, { passive: true })
    window.visualViewport?.addEventListener('resize', onResize, { passive: true })
    void Promise.all(animations.map(animation => animation.finished)).then(() => finish(true), () => finish(true))
  } catch { finish(true) }
  return () => finish(false)
}
