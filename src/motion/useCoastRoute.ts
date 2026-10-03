import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { startCoastRoute, type CoastRouteController } from './coastRouteMotion'
import { useSceneMode, type SceneMode } from './sceneMode'

type CoastRouteRefs = {
  root: RefObject<HTMLElement | null>
  track: RefObject<HTMLElement | null>
  stage: RefObject<HTMLElement | null>
  map: RefObject<HTMLElement | null>
}

// Scoped scene lifecycle: one controller per mode, destroyed on breakpoint,
// reduced-motion or route changes (StrictMode's double mount included).
export function useCoastRoute(refs: CoastRouteRefs, steps: number, onActive: (index: number) => void) {
  const preferred = useSceneMode()
  const [failed, setFailed] = useState<SceneMode | null>(null)
  const mode: SceneMode = failed === preferred ? 'static' : preferred
  const controller = useRef<CoastRouteController | null>(null)
  const latest = useRef(onActive)
  useLayoutEffect(() => { latest.current = onActive })

  useLayoutEffect(() => {
    const { root, track, stage, map } = refs
    if (!root.current || !track.current || !stage.current || !map.current) return
    let instance: CoastRouteController
    try {
      instance = startCoastRoute({ mode, root: root.current, track: track.current, stage: stage.current, map: map.current, steps, onActive: index => latest.current(index) })
    } catch (error) {
      console.error('Coast route motion unavailable; showing the static scene.', error)
      // The static layout needs no controller to remain complete.
      if (mode !== 'static') queueMicrotask(() => setFailed(mode))
      return
    }
    controller.current = instance
    return () => { instance.destroy(); controller.current = null }
  }, [mode, refs, steps])

  const select = useCallback((index: number) => {
    if (controller.current) return controller.current.select(index)
    refs.root.current?.querySelectorAll<HTMLElement>('[data-area-panel]')[index]?.scrollIntoView({ block: 'start' })
    latest.current(index)
  }, [refs])

  return { mode, select }
}
