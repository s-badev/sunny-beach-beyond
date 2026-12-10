const KEYBOARD_NAV_KEYS = new Set([
  'Tab',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
])

export function trackInputModality() {
  const root = document.documentElement
  const setPointer = () => {
    root.dataset.inputModality = 'pointer'
  }
  const setKeyboard = (event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return
    if (KEYBOARD_NAV_KEYS.has(event.key)) {
      root.dataset.inputModality = 'keyboard'
    }
  }
  window.addEventListener('pointerdown', setPointer, { capture: true, passive: true })
  window.addEventListener('mousedown', setPointer, { capture: true, passive: true })
  window.addEventListener('touchstart', setPointer, { capture: true, passive: true })
  window.addEventListener('keydown', setKeyboard, { capture: true })
}
