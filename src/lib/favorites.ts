import { useMemo } from 'react'
import { storedValue } from './storedValue'

const MAX_FAVORITES = 500

export function cleanFavorites(value: unknown): string[] {
  const ids = Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string' && id.length <= 80) : []
  return [...new Set(ids)].slice(0, MAX_FAVORITES)
}

export function toggled(ids: readonly string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]
}

export function favoritesFirst<T extends { id: string }>(list: readonly T[], favorites: ReadonlySet<string>): T[] {
  return [...list].sort((a, b) => Number(favorites.has(b.id)) - Number(favorites.has(a.id)))
}

export const favoritesStore = storedValue('aurora.favoritos', cleanFavorites)

export function useFavorites(): [ReadonlySet<string>, (id: string) => boolean] {
  const ids = favoritesStore.use()
  const set = useMemo(() => new Set(ids), [ids])
  return [set, (id) => favoritesStore.update((current) => toggled(current, id))]
}
