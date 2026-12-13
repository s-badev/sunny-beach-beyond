const reloadKey = 'sbb.route-reload.v1'
const attemptTimeout = 8000
let managedImports = 0

export function reloadRouteOnce(): boolean {
  if (!navigator.onLine) return false
  try {
    if (sessionStorage.getItem(reloadKey)) return false
    sessionStorage.setItem(reloadKey, '1')
  } catch {
    return false
  }
  window.location.reload()
  return true
}

export function installRouteRecovery() {
  window.addEventListener('vite:preloadError', event => {
    // Managed imports handle retries before deciding whether to reload.
    // Speculative prefetch failures must never reload a working page.
    if (managedImports === 0 && reloadRouteOnce()) event.preventDefault()
  })
}

class RouteLoadTimeout extends Error {
  constructor() { super('Route import timed out after 8000ms') }
}

function managedImport<T>(load: () => Promise<T>): Promise<T> {
  managedImports++
  return Promise.resolve().then(load).finally(() => { managedImports-- })
}

async function boundedImport<T>(load: () => Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    return await Promise.race([
      managedImport(load),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new RouteLoadTimeout()), attemptTimeout)
      }),
    ])
  } finally {
    clearTimeout(timer)
  }
}

export async function importWithRecovery<T>(load: () => Promise<T>): Promise<T> {
  let failure: unknown
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await new Promise(resolve => setTimeout(resolve, attempt * 500))
    try { return await boundedImport(load) }
    catch (error) { failure = error }
  }
  // An indefinitely pending connection gets a visible retry action. Refreshing
  // automatically in that case could replace the usable shell with a network error.
  if (!(failure instanceof RouteLoadTimeout)) reloadRouteOnce()
  throw failure
}

export function prefetchRoute(load: () => Promise<unknown>) {
  // Keep the rejection handled even if the network request takes a long time.
  void managedImport(load).catch(() => {})
}
