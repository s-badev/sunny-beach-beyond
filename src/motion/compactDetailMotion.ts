type Box = { left: number; top: number; width: number; height: number }
export type CompactPhotoOrigin = { image: HTMLImageElement; box: Box; src: string; slot: string; scale: number; position: string }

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
  return { image, box, src: image.currentSrc, slot: slot.dataset.slotId ?? '', scale: matrix.a, position: style.objectPosition }
}

function compactParts(dialog: HTMLDialogElement) {
  return {
    panel: dialog.querySelector<HTMLElement>('.discover-dialog__panel'),
    backdrop: dialog.querySelector<HTMLElement>('.discover-dialog__backdrop'),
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

function flightFrames(from: Box, to: Box, root: DOMRect) {
  const frame = (box: Box) => ({ left: `${box.left - root.left}px`, top: `${box.top - root.top}px`, width: `${box.width}px`, height: `${box.height}px` })
  return [frame(from), frame(to)]
}

export function openCompactDetail(dialog: HTMLDialogElement, origin: CompactPhotoOrigin | null): () => void {
  const { panel, backdrop, slot, title, copy } = compactParts(dialog)
  if (!panel || !backdrop || !slot || !title || !copy) return () => {}
  const animations: Animation[] = []
  let flight: HTMLElement | null = null
  let done = false
  const sourceVisibility = origin?.image.style.visibility ?? ''
  const viewport = () => [innerWidth, innerHeight, window.visualViewport?.width, window.visualViewport?.height, window.visualViewport?.scale].join('|')
  const openingViewport = viewport()
  const finish = () => {
    if (done) return
    done = true
    animations.forEach(animation => animation.cancel())
    flight?.remove()
    if (origin) origin.image.style.visibility = sourceVisibility
    delete dialog.dataset.compactOpening
    window.removeEventListener('resize', onResize)
    window.visualViewport?.removeEventListener('resize', onResize)
  }
  const onResize = () => { if (viewport() !== openingViewport) finish() }
  const run = (element: Element, id: string, frames: Keyframe[], duration: number, delay = 0) => {
    const animation = element.animate(frames, { duration, delay, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'both' })
    animation.id = id
    animations.push(animation)
  }
  try {
    const photo = slot.querySelector<HTMLImageElement>('img')
    const travel = !!(origin && origin.image.isConnected && origin.slot === slot.dataset.slotId && photo?.complete && photo.naturalWidth)
    dialog.dataset.compactOpening = travel ? 'travel' : 'reveal'
    run(backdrop, 'compact-backdrop', [{ opacity: 0 }, { opacity: 1 }], 180)
    run(panel, 'compact-surface', [{ backgroundColor: 'color-mix(in srgb, var(--cream-50) 85%, transparent)' }, { backgroundColor: getComputedStyle(panel).backgroundColor }], 260)
    run(copy, 'compact-copy', [{ opacity: .65 }, { opacity: 1 }], 260)
    run(title, 'compact-title', [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], 320, 130)
    if (travel && origin) {
      const end = slot.getBoundingClientRect()
      flight = flightLayer(origin.src, origin.position)
      dialog.append(flight)
      origin.image.style.visibility = 'hidden'
      if (photo) run(photo, 'compact-photo-handoff', [{ opacity: 0 }, { opacity: 0, offset: .86 }, { opacity: 1 }], 550)
      run(flight, 'compact-photo-travel', flightFrames(origin.box, end, dialog.getBoundingClientRect()), 500)
      run(flight, 'compact-photo-fade', [{ opacity: 1 }, { opacity: 1, offset: .88 }, { opacity: 0 }], 550)
    } else run(slot, 'compact-photo-reveal', [{ opacity: .7, clipPath: 'inset(0 0 12% 0)' }, { opacity: 1, clipPath: 'inset(0)' }], 320)
    window.addEventListener('resize', onResize, { passive: true })
    window.visualViewport?.addEventListener('resize', onResize, { passive: true })
    void Promise.all(animations.map(animation => animation.finished)).then(finish, finish)
  } catch { finish() }
  return finish
}

export function closeCompactDetail(dialog: HTMLDialogElement, card: HTMLElement | null, onComplete: () => void): () => void {
  const { panel, backdrop, slot } = compactParts(dialog)
  if (!panel || !backdrop || !slot) { onComplete(); return () => {} }
  const animations: Animation[] = []
  let flight: HTMLElement | null = null
  let done = false
  let source: CompactPhotoOrigin | null = null
  let sourceVisibility = ''
  const viewport = () => [innerWidth, innerHeight, window.visualViewport?.width, window.visualViewport?.height, window.visualViewport?.scale].join('|')
  const closingViewport = viewport()
  const finish = (complete: boolean) => {
    if (done) return
    done = true
    animations.forEach(animation => animation.cancel())
    flight?.remove()
    if (source) source.image.style.visibility = sourceVisibility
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
    source = captureCompactPhoto(card, true)
    const photo = slot.querySelector<HTMLImageElement>('img')
    const travel = !!(source && photo?.complete && photo.naturalWidth && source.slot === slot.dataset.slotId)
    dialog.dataset.compactClosing = travel ? 'travel' : 'fade'
    run(backdrop, 'compact-backdrop-out', [{ opacity: 1 }, { opacity: 0 }], travel ? 320 : 180)
    run(panel, 'compact-panel-out', [{ opacity: 1 }, { opacity: 0 }], travel ? 300 : 180)
    if (travel && source && photo) {
      sourceVisibility = source.image.style.visibility
      flight = flightLayer(photo.currentSrc, getComputedStyle(photo).objectPosition)
      dialog.append(flight)
      source.image.style.visibility = 'hidden'
      run(flight, 'compact-photo-return', flightFrames(slot.getBoundingClientRect(), source.box, dialog.getBoundingClientRect()), 320)
    }
    window.addEventListener('resize', onResize, { passive: true })
    window.visualViewport?.addEventListener('resize', onResize, { passive: true })
    void Promise.all(animations.map(animation => animation.finished)).then(() => finish(true), () => finish(true))
  } catch { finish(true) }
  return () => finish(false)
}
