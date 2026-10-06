type Box = { left: number; top: number; width: number; height: number }
// A soft photographic edge: the slot's mask layers and the mask size (--edge-out) that pushes each
// ramp outside the frame. Animating mask-size between the two dissolves an edge in or out.
type Edge = { image: string; position: string; out: string; layers: number }
export type AreaPhotoOrigin = {
  image: HTMLImageElement; box: Box; src: string; slot: string; scale: number; position: string; edge?: Edge | null
}

function readEdge(slot: HTMLElement): Edge | null {
  const style = getComputedStyle(slot)
  const out = style.getPropertyValue('--edge-out').trim()
  if (!style.maskImage || style.maskImage === 'none' || !out) return null
  return { image: style.maskImage, position: style.maskPosition, out, layers: style.maskPosition.split(',').length }
}

// Capture before showModal makes the card inert (and removes its hover state).
export function captureAreaPhoto(card: HTMLElement): AreaPhotoOrigin | null {
  if (!matchMedia('(min-width: 1024px) and (min-height: 680px)').matches) return null
  const image = card.querySelector<HTMLImageElement>('.media-slot > img')
  const slot = image?.closest<HTMLElement>('.media-slot')
  if (!image?.complete || !image.naturalWidth || !slot) return null
  const box = slot.getBoundingClientRect()
  if (box.width <= 0 || box.height <= 0 || box.left < 0 || box.top < 0 || box.right > innerWidth || box.bottom > innerHeight) return null
  if (![ [box.left + 2, box.top + 2], [box.right - 2, box.bottom - 2] ].every(([x, y]) => card.contains(document.elementFromPoint(x, y)))) return null
  const style = getComputedStyle(image)
  const matrix = new DOMMatrixReadOnly(style.transform)
  if (matrix.b || matrix.c || Math.abs(matrix.a - matrix.d) > .001) return null
  return { image, box, src: image.currentSrc, slot: slot.dataset.slotId ?? '', scale: matrix.a, position: style.objectPosition, edge: readEdge(slot) }
}

// One owner for the area opening. The temporary photo stays in the dialog's
// native top layer, below its controls, and never enters the accessibility tree.
export function openAreaDetail(dialog: HTMLDialogElement, origin: AreaPhotoOrigin | null): () => void {
  const panel = dialog.querySelector<HTMLElement>('.discover-dialog__panel')
  const content = dialog.querySelector<HTMLElement>('.discover-dialog__content')
  const slot = dialog.querySelector<HTMLElement>('.discover-dialog__media .media-slot')
  const photo = slot?.querySelector<HTMLImageElement>('img')
  const title = dialog.querySelector<HTMLElement>('#discover-dialog-title')
  const backdrop = dialog.querySelector<HTMLElement>('.discover-dialog__backdrop')
  if (!panel || !content || !slot || !title || !backdrop) return () => {}
  const animations: Animation[] = []
  let flight: HTMLElement | null = null
  let done = false
  const viewport = () => [innerWidth, innerHeight, window.visualViewport?.width, window.visualViewport?.height, window.visualViewport?.scale].join('|')
  const openingViewport = viewport()
  const onResize = () => { if (viewport() !== openingViewport) finish() }
  const sourceVisibility = origin?.image.style.visibility ?? ''
  const finish = () => {
    if (done) return
    done = true
    animations.forEach(animation => animation.cancel())
    flight?.remove()
    if (origin) origin.image.style.visibility = sourceVisibility
    delete dialog.dataset.areaOpening
    window.removeEventListener('resize', onResize)
    window.visualViewport?.removeEventListener('resize', onResize)
  }
  const run = (element: Element, id: string, frames: Keyframe[], duration: number, delay = 0, easing = 'cubic-bezier(.22, 1, .36, 1)') => {
    const animation = element.animate(frames, { duration, delay, easing, fill: 'both' })
    animation.id = id
    animations.push(animation)
  }
  try {
    const travel = !!(origin && origin.image.isConnected && photo && origin.slot === slot.dataset.slotId && matchMedia('(min-width: 1024px) and (min-height: 680px)').matches)
    dialog.dataset.areaOpening = travel ? 'travel' : 'mask'
    run(backdrop, 'area-backdrop', [{ opacity: 0 }, { opacity: 1 }], 220)
    // The surface becomes opaque quickly, so the page beneath never ghosts through the arriving text.
    run(panel, 'area-surface', [{ backgroundColor: 'transparent' }, { backgroundColor: getComputedStyle(panel).backgroundColor }], 180)
    run(content, 'area-content', [{ opacity: travel ? 0 : .65 }, { opacity: 1 }], 300)
    run(title, 'area-title', [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], 360, travel ? 180 : 60)
    if (travel && origin && photo) {
      const end = slot.getBoundingClientRect()
      const root = dialog.getBoundingClientRect()
      flight = document.createElement('div')
      flight.className = 'discover-dialog__flight'
      flight.setAttribute('aria-hidden', 'true')
      const image = new Image()
      image.src = origin.src
      image.alt = ''
      image.draggable = false
      flight.append(image)
      dialog.append(flight)
      origin.image.style.visibility = 'hidden'
      // Animate the crop window, not a non-uniform image scale. object-fit keeps
      // intrinsic proportions at every intermediate size; hover scale is uniform.
      run(flight, 'area-photo-travel', [
        { left: `${origin.box.left - root.left}px`, top: `${origin.box.top - root.top}px`, width: `${origin.box.width}px`, height: `${origin.box.height}px` },
        { left: `${end.left - root.left}px`, top: `${end.top - root.top}px`, width: `${end.width}px`, height: `${end.height}px` },
      ], 600, 0, 'cubic-bezier(.4, 0, .2, 1)')
      run(image, 'area-photo-crop', [{ transform: `scale(${origin.scale})`, objectPosition: origin.position }, { transform: 'scale(1)', objectPosition: getComputedStyle(photo).objectPosition }], 600, 0, 'cubic-bezier(.4, 0, .2, 1)')
      // The chapter's soft edge dissolves while the detail's own edge forms, so the photograph never
      // shows a hard frame at either end of the travel. Both mask sets intersect on the flight.
      const edges = [origin.edge, readEdge(slot)]
      const [from, to] = edges
      if (from || to) {
        const settled = (edge: Edge) => Array(edge.layers).fill('100% 100%').join(', ')
        const sizes = (a: string | undefined, b: string | undefined) => [a, b].filter(Boolean).join(', ')
        Object.assign(flight.style, {
          maskImage: edges.flatMap(edge => edge ? [edge.image] : []).join(', '),
          maskPosition: edges.flatMap(edge => edge ? [edge.position] : []).join(', '),
          maskRepeat: 'no-repeat', maskComposite: 'intersect',
        })
        run(flight, 'area-photo-edge', [
          { maskSize: sizes(from ? settled(from) : undefined, to?.out) },
          { maskSize: sizes(from?.out, to ? settled(to) : undefined) },
        ], 600, 0, 'cubic-bezier(.4, 0, .2, 1)')
      }
      run(flight, 'area-photo-fade', [{ opacity: 1 }, { opacity: 1, offset: .9 }, { opacity: 0 }], 650, 0, 'linear')
      run(photo, 'area-photo-handoff', [{ opacity: 0 }, { opacity: 0, offset: .9 }, { opacity: 1 }], 650, 0, 'linear')
    } else {
      run(slot, 'area-photo-mask', [{ clipPath: 'inset(0 0 22% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], 360)
    }
    window.addEventListener('resize', onResize, { passive: true })
    window.visualViewport?.addEventListener('resize', onResize, { passive: true })
    void Promise.all(animations.map(animation => animation.finished)).then(finish, finish)
  } catch { finish() }
  return finish
}
