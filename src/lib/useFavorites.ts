import { useSyncExternalStore } from 'react'
import { FAVORITES_KEY, loadFavorites, MAX_FAVORITES, toggleFavorite } from './favorites'
import { writeItem } from './storage'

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

function notify() {
  for (const listener of listeners) listener()
}

function toggle(id: string) {
  favorites = toggleFavorite(snapshot(), id)
  notify()
}

export function addFavorites(ids: readonly string[]) {
  favorites = new Set([...new Set([...snapshot(), ...ids])].slice(0, MAX_FAVORITES))
  writeItem(FAVORITES_KEY, JSON.stringify([...favorites]))
  notify()
}

export function useFavorites(): [ReadonlySet<string>, (id: string) => void] {
  return [useSyncExternalStore(subscribe, snapshot), toggle]
}
