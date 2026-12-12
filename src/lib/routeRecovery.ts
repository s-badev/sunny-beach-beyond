const reloadKey = 'sbb.route-reload.v1'

// One automatic recovery per tab. Keep the guard after success and manual retries,
// so a permanently missing chunk can never cause a reload loop.
export function reloadRouteOnce(): boolean {
  try {
    if (sessionStorage.getItem(reloadKey)) return false
    sessionStorage.setItem(reloadKey, '1')
  } catch {
    // When storage is unavailable, show the error UI instead of risking a loop.
    return false
  }
  window.location.reload()
  return true
}

export function installRouteRecovery() {
  window.addEventListener('vite:preloadError', event => {
    if (reloadRouteOnce()) event.preventDefault()
    // On the next failure let the rejection reach the route error boundary.
  })
}

export function importWithRecovery<T>(load: () => Promise<T>): Promise<T> {
  return load().catch(error => {
    reloadRouteOnce()
    throw error
  })
}
