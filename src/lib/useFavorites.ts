import { useSyncExternalStore } from 'react'
import { FAVORITES_KEY, loadFavorites, toggleFavorite } from './favorites'

let favorites: ReadonlySet<string> | null = null
const listeners = new Set<() => void>()

function snapshot(): ReadonlySet<string> {
  favorites ??= loadFavorites()
  return favorites
}

function subscribe(listener: () => void) {
  const onOtherWindow = (event: StorageEvent) => {
    if (event.key !== null && event.key !== FAVORITES_KEY) return
    favorites = null
    listener()
  }
  listeners.add(listener)
  window.addEventListener('storage', onOtherWindow)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onOtherWindow)
  }
}

function toggle(id: string) {
  favorites = toggleFavorite(snapshot(), id)
  for (const listener of listeners) listener()
}

export function useFavorites(): [ReadonlySet<string>, (id: string) => void] {
  return [useSyncExternalStore(subscribe, snapshot), toggle]
}
