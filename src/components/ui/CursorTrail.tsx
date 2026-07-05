import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'

type TrailParticle = {
  id: number
  x: number
  y: number
}

const MAX_PARTICLES = 14
const PARTICLE_LIFETIME_MS = 520

export function CursorTrail() {
  const [particles, setParticles] = useState<TrailParticle[]>([])

  useEffect(() => {
    if (typeof window === 'undefined') return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const coarsePointer = window.matchMedia('(pointer: coarse)')
    if (reducedMotion.matches || coarsePointer.matches) return

    let nextId = 0
    let frame = 0
    let lastX = 0
    let lastY = 0

    function addParticle() {
      frame = 0
      const id = nextId
      nextId += 1

      setParticles((current) => [...current.slice(-(MAX_PARTICLES - 1)), { id, x: lastX, y: lastY }])
      window.setTimeout(() => {
        setParticles((current) => current.filter((particle) => particle.id !== id))
      }, PARTICLE_LIFETIME_MS)
    }

    function handlePointerMove(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return
      lastX = event.clientX
      lastY = event.clientY
      if (frame) return
      frame = window.requestAnimationFrame(addParticle)
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  if (particles.length === 0) return null

  return (
    <div className="cursor-trail" aria-hidden="true">
      {particles.map((particle) => (
        <span
          key={particle.id}
          className="cursor-trail-dot"
          style={{
            '--trail-x': `${particle.x}px`,
            '--trail-y': `${particle.y}px`,
          } as CSSProperties}
        />
      ))}
    </div>
  )
}
