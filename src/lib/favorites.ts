import { type Reader, readItem, type Writer, writeItem } from './storage'

export const FAVORITES_KEY = 'aurora.favoritos'
export const MAX_FAVORITES = 500

export function cleanFavorites(value: unknown): string[] {
  const ids = Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string' && id.length <= 80) : []
  return ids.slice(0, MAX_FAVORITES)
}

export function loadFavorites(storage?: Reader): ReadonlySet<string> {
  const raw = readItem(FAVORITES_KEY, storage)
  if (!raw) return new Set()
  try {
    return new Set(cleanFavorites(JSON.parse(raw)))
  } catch (error) {
    console.error('Favoritos ilegíveis; começando sem favoritos.', error)
    return new Set()
  }
}

export function toggleFavorite(favorites: ReadonlySet<string>, id: string, storage?: Writer): ReadonlySet<string> {
  const next = new Set(favorites)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  writeItem(FAVORITES_KEY, JSON.stringify([...next]), storage)
  return next
}

export function favoritesFirst<T extends { id: string }>(list: readonly T[], favorites: ReadonlySet<string>): T[] {
  return [...list].sort((a, b) => Number(favorites.has(b.id)) - Number(favorites.has(a.id)))
}
