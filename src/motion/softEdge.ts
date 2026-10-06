// A soft photographic edge: the slot's mask layers and the mask size (--edge-out) that pushes each
// ramp outside the frame. Animating mask-size between the two dissolves an edge in or out.
export type Edge = { image: string; position: string; out: string; layers: number }

export function readEdge(slot: HTMLElement): Edge | null {
  const style = getComputedStyle(slot)
  const out = style.getPropertyValue('--edge-out').trim()
  if (!style.maskImage || style.maskImage === 'none' || !out) return null
  return { image: style.maskImage, position: style.maskPosition, out, layers: style.maskPosition.split(',').length }
}

// A travelling photo carries both edges, intersected: the origin's settled edge dissolves while the
// destination's forms, so the flight never shows a hard frame at either end. Returns the mask-size
// keyframes to animate alongside the travel, or null when neither end has a soft edge.
export function carryEdges(flight: HTMLElement, from: Edge | null | undefined, to: Edge | null | undefined): Keyframe[] | null {
  if (!from && !to) return null
  const edges = [from, to]
  const settled = (edge: Edge) => Array(edge.layers).fill('100% 100%').join(', ')
  const sizes = (a: string | undefined, b: string | undefined) => [a, b].filter(Boolean).join(', ')
  Object.assign(flight.style, {
    maskImage: edges.flatMap(edge => edge ? [edge.image] : []).join(', '),
    maskPosition: edges.flatMap(edge => edge ? [edge.position] : []).join(', '),
    maskRepeat: 'no-repeat', maskComposite: 'intersect',
  })
  return [
    { maskSize: sizes(from ? settled(from) : undefined, to?.out) },
    { maskSize: sizes(from?.out, to ? settled(to) : undefined) },
  ]
}
