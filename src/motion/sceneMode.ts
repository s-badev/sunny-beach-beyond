import { useSyncExternalStore } from 'react'

// pinned: desktop scrubbed scene; flow: vertical panels with light motion;
// static: complete, motionless layout (reduced motion and failure fallback).
export type SceneMode = 'pinned' | 'flow' | 'static'

export const sceneQueries = {
  reduce: '(prefers-reduced-motion: reduce)',
  // Short desktop windows cannot hold the pinned stage (map, photograph, name and text group)
  // without clipping or crowding; below 720 px they use the complete normal-flow chapters.
  pinned: '(min-width: 1024px) and (min-height: 720px)',
  // Tablet keeps a compact sticky map only when enough height remains below it.
  tabletSticky: '(min-width: 768px) and (max-width: 1023px) and (min-height: 720px)',
} as const

function subscribe(update: () => void) {
  const lists = Object.values(sceneQueries).map(query => window.matchMedia(query))
  lists.forEach(list => list.addEventListener('change', update))
  return () => lists.forEach(list => list.removeEventListener('change', update))
}

function snapshot(): SceneMode {
  if (window.matchMedia(sceneQueries.reduce).matches) return 'static'
  return window.matchMedia(sceneQueries.pinned).matches ? 'pinned' : 'flow'
}

export function useSceneMode(): SceneMode {
  return useSyncExternalStore<SceneMode>(subscribe, snapshot, () => 'static')
}

export function prefersReducedMotion() {
  return window.matchMedia(sceneQueries.reduce).matches
}
