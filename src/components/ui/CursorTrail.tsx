import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'

type TrailParticle = {
  id: number
  x: number
  y: number
  size: number
  createdAt: number
}

const PARTICLE_LIFETIME = 560
const MAX_PARTICLES = 12

export function CursorTrail() {
  const [particles, setParticles] = useState<TrailParticle[]>([])

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const hasCoarsePointer = window.matchMedia('(pointer: coarse)').matches

    if (prefersReducedMotion || hasCoarsePointer) return

    let nextId = 0
    let lastParticleAt = 0

    function pruneParticles() {
      const now = performance.now()
      setParticles((current) => current.filter((particle) => now - particle.createdAt < PARTICLE_LIFETIME))
    }

    function handlePointerMove(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return

      const now = performance.now()
      if (now - lastParticleAt < 42) return

      lastParticleAt = now
      const id = Math.round(now) + nextId
      nextId += 1

      setParticles((current) => {
        const alive = current.filter((particle) => now - particle.createdAt < PARTICLE_LIFETIME)
        return [
          ...alive,
          {
            id,
            x: event.clientX,
            y: event.clientY,
            size: 4 + Math.random() * 4,
            createdAt: now,
          },
        ].slice(-MAX_PARTICLES)
      })
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    const pruneTimer = window.setInterval(pruneParticles, 180)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.clearInterval(pruneTimer)
    }
  }, [])

  if (particles.length === 0) return null

  return (
    <div className="cursor-trail" aria-hidden="true">
      {particles.map((particle) => (
        <span
          key={particle.id}
          className="cursor-trail-dot"
          style={
            {
              '--trail-x': `${particle.x}px`,
              '--trail-y': `${particle.y}px`,
              '--trail-size': `${particle.size}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
