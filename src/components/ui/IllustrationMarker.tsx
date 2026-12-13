import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Sparkles } from 'lucide-react'
import type { MediaKind } from '../../data/mediaSlots'
import { hasIllustrationMarker } from '../../lib/illustrationMarker'
import { useCopy } from '../../i18n/useCopy'
import './IllustrationMarker.css'

export function IllustrationMarker({ kind }: { kind?: MediaKind }) {
  return hasIllustrationMarker(kind) ? <MarkerButton kind={kind} /> : null
}

function MarkerButton({ kind }: { kind?: MediaKind }) {
  const text = useCopy()
  const label = text(kind === 'ai-generated' ? 'media.aiMarker' : 'discover.photoIllustrative')
  const id = useId()
  const button = useRef<HTMLButtonElement>(null)
  const tooltip = useRef<HTMLSpanElement>(null)
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const [host, setHost] = useState<Element | null>(null)
  const prepare = () => setHost(button.current?.closest('dialog[open]') ?? document.body)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [pinned, setPinned] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const open = !dismissed && (hovered || focused || pinned)
  const cancelLeave = () => clearTimeout(leaveTimer.current)
  const enter = () => { prepare(); cancelLeave(); setHovered(true); setDismissed(false) }
  const leave = () => { cancelLeave(); leaveTimer.current = setTimeout(() => setHovered(false), 120) }

  useEffect(() => () => clearTimeout(leaveTimer.current), [])

  useLayoutEffect(() => {
    if (!open) return
    const position = () => {
      if (!button.current || !tooltip.current) return
      const anchor = button.current.getBoundingClientRect()
      const box = tooltip.current.getBoundingClientRect()
      tooltip.current.style.left = `${Math.max(12, Math.min(anchor.left, window.innerWidth - box.width - 12))}px`
      tooltip.current.style.top = `${anchor.bottom + box.height + 8 < window.innerHeight ? anchor.bottom + 6 : Math.max(8, anchor.top - box.height - 6)}px`
    }
    position()
    window.addEventListener('resize', position)
    window.addEventListener('scroll', position, true)
    return () => {
      window.removeEventListener('resize', position)
      window.removeEventListener('scroll', position, true)
    }
  }, [open, label])

  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !button.current?.contains(event.target) && !tooltip.current?.contains(event.target)) {
        cancelLeave(); setHovered(false); setFocused(false); setPinned(false)
      }
    }
    document.addEventListener('pointerdown', outside, true)
    return () => document.removeEventListener('pointerdown', outside, true)
  }, [open])

  // Portalling into the open dialog keeps the tooltip in its modal top layer, outside cropped photos.
  return <span className="illustration-marker" data-kind={kind} data-no-translate>
    <button ref={button} type="button" className="illustration-marker__button" aria-label={label}
      aria-expanded={open} aria-describedby={open ? id : undefined}
      onPointerEnter={event => { if (event.pointerType === 'mouse') enter() }}
      onPointerLeave={leave}
      onPointerDown={event => { event.stopPropagation(); if (event.pointerType === 'touch') setFocused(false) }}
      onFocus={event => { prepare(); setFocused(event.currentTarget.matches(':focus-visible')); setDismissed(false) }}
      onBlur={() => { setFocused(false); setPinned(false) }}
      onClick={event => { prepare(); event.preventDefault(); event.stopPropagation(); setPinned(value => !value); setDismissed(false) }}
      onKeyDown={event => {
        if (event.key === 'Escape' && open) { event.preventDefault(); event.stopPropagation(); setDismissed(true); setPinned(false) }
        if (event.key === 'Enter' || event.key === ' ') event.stopPropagation()
      }}>
      <span className="illustration-marker__disc"><Sparkles size={14} aria-hidden="true" /></span>
    </button>
    {open && host && createPortal(<span ref={tooltip} id={id} role="tooltip" className="illustration-marker__tooltip"
      onPointerEnter={enter} onPointerLeave={leave}>{label}</span>, host)}
  </span>
}
