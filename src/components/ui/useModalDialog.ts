import { useEffect, useLayoutEffect, useRef, type KeyboardEvent, type RefObject, type SyntheticEvent } from 'react'

type DialogHandlers = {
  onCancel: (event: SyntheticEvent<HTMLDialogElement>) => void
  onKeyDown: (event: KeyboardEvent<HTMLDialogElement>) => void
}

const focusable = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Behaviour shared by the site's modal dialogs. The dialog component is mounted only while open:
 * on mount it is shown modally (rest of the page inert) and the page scroll is locked; on unmount focus
 * goes back to the element that opened it.
 *
 * - Escape closes. Tab and Shift+Tab stay inside the dialog.
 * - `restoreFocus` may return the element to focus on close, `null` to leave focus alone (when the close is
 *   a navigation and the next page places focus itself), or `undefined` for the previously focused element.
 * - The first element marked `data-autofocus` takes focus on open.
 */
export function useModalDialog(onClose: () => void, restoreFocus?: () => HTMLElement | null | undefined): [RefObject<HTMLDialogElement | null>, DialogHandlers] {
  const ref = useRef<HTMLDialogElement>(null)
  // The latest callbacks, read when an event or the cleanup happens.
  const latest = useRef({ onClose, restoreFocus })
  useEffect(() => { latest.current = { onClose, restoreFocus } })

  // A layout effect, so on unmount the scroll lock is released before any page that mounts next (a dialog of
  // its own, say) reads the body's style.
  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const { overflow, paddingRight } = document.body.style
    const scrollbar = window.innerWidth - document.documentElement.clientWidth
    const padding = parseFloat(getComputedStyle(document.body).paddingRight) || 0
    if (!dialog.open) dialog.showModal()
    document.body.style.overflow = 'hidden'
    document.body.style.paddingRight = `${padding + scrollbar}px`
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true })
    return () => {
      document.body.style.overflow = overflow
      document.body.style.paddingRight = paddingRight
      if (dialog.open) dialog.close()
      const target = latest.current.restoreFocus?.()
      if (target === null) return
      const element = target ?? previous
      if (element?.isConnected) element.focus({ preventScroll: true })
    }
  }, [])

  const handlers: DialogHandlers = {
    onCancel(event: SyntheticEvent<HTMLDialogElement>) {
      event.preventDefault()
      latest.current.onClose()
    },
    onKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
      if (event.key === 'Escape') { event.preventDefault(); latest.current.onClose(); return }
      if (event.key !== 'Tab') return
      const controls = [...event.currentTarget.querySelectorAll<HTMLElement>(focusable)].filter(control => control.getClientRects().length > 0)
      const first = controls[0]
      const last = controls[controls.length - 1]
      if (!first || !last) return
      const active = document.activeElement
      if (event.shiftKey && (active === first || !event.currentTarget.contains(active))) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && (active === last || !event.currentTarget.contains(active))) { event.preventDefault(); first.focus() }
    },
  }
  return [ref, handlers]
}
