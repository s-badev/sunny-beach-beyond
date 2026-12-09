import { readDiscoverView, type DiscoverView } from './guideContent'

export type ScrollPoint = { x: number; y: number }
export type NavigationOrigin = { from: string; view: DiscoverView | null; scroll: ScrollPoint | null; focusId?: string }

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function safeSitePath(value: unknown): string | null {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || value.includes('\\') || [...value].some(char => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127)) return null
  try {
    const url = new URL(value, window.location.origin)
    return url.origin === window.location.origin ? url.pathname + url.search + url.hash : null
  } catch { return null }
}

export function readScrollPoint(value: unknown): ScrollPoint | null {
  if (!record(value)) return null
  const { x, y } = value
  return typeof x === 'number' && typeof y === 'number' && Number.isFinite(x) && Number.isFinite(y) && x >= 0 && y >= 0 && x <= 1e7 && y <= 1e7 ? { x, y } : null
}

function readFocusId(value: unknown): string | undefined {
  return typeof value === 'string' && /^guide-trigger-[a-z0-9-]{1,80}$/.test(value) ? value : undefined
}

export function readNavigationOrigin(state: unknown): NavigationOrigin | null {
  if (!record(state)) return null
  const path = safeSitePath(state.from)
  if (!path) return null
  const url = new URL(path, window.location.origin)
  const isDiscover = url.pathname === '/discover'
  // Returning to a parent never reopens its detail dialog. Labels are derived
  // through useCopy from a known view, not trusted arbitrary text in history.
  if (isDiscover) url.searchParams.delete('detail')
  return { from: url.pathname + url.search + url.hash, view: isDiscover ? readDiscoverView(url.searchParams.get('view')) : null, scroll: readScrollPoint(state.scroll), focusId: readFocusId(state.focusId) }
}

export function readNavigationReturn(state: unknown, path: string) {
  if (!record(state) || !record(state.navigationReturn)) return null
  const value = state.navigationReturn
  if (safeSitePath(value.path) !== path) return null
  const scroll = readScrollPoint(value.scroll)
  return scroll ? { scroll, focusId: readFocusId(value.focusId) } : null
}

let dialogSession: string | null = null
function dialogSessionId() {
  if (dialogSession) return dialogSession
  try {
    dialogSession = sessionStorage.getItem('sunny.dialog-session.v1') || crypto.randomUUID()
    sessionStorage.setItem('sunny.dialog-session.v1', dialogSession)
  } catch { dialogSession = crypto.randomUUID() }
  return dialogSession
}

export function markDialogEntry(base: string, entryId: string) {
  return { discoverDialog: { session: dialogSessionId(), base, entryId } }
}

export function isSessionDialogEntry(state: unknown, base: string, entryId: string | null) {
  if (!record(state) || !record(state.discoverDialog)) return false
  const value = state.discoverDialog
  return value.session === dialogSessionId() && value.entryId === entryId && safeSitePath(value.base) === base
}
