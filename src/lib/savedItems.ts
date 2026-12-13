import { storedValue } from './storedValue'

export type SavedKind = 'antibiotics' | 'extras'
export type SavedItems = Readonly<Record<SavedKind, readonly string[]>>
export type SaveResult = 'salvo' | 'vazio' | 'longo' | 'repetido' | 'cheio' | 'falhou'

export const MAX_SAVED = 50
const MAX_LENGTH = 300

function cleanList(value: unknown): string[] {
  const texts = Array.isArray(value) ? value.filter((t): t is string => typeof t === 'string').map((t) => t.trim()) : []
  return [...new Set(texts.filter((t) => t && t.length <= MAX_LENGTH))].slice(0, MAX_SAVED)
}

export function cleanSaved(value: unknown): SavedItems {
  const lists = typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {}
  return { antibiotics: cleanList(lists.antibiotics), extras: cleanList(lists.extras) }
}

export function addSaved(items: SavedItems, kind: SavedKind, text: string): { items: SavedItems; result: SaveResult } {
  const t = text.trim()
  const problem = !t ? 'vazio' : t.length > MAX_LENGTH ? 'longo' : items[kind].includes(t) ? 'repetido' : items[kind].length >= MAX_SAVED ? 'cheio' : null
  return problem ? { items, result: problem } : { items: { ...items, [kind]: [...items[kind], t] }, result: 'salvo' }
}

export function mergeSaved(here: SavedItems, there: SavedItems): SavedItems {
  return cleanSaved({ antibiotics: [...here.antibiotics, ...there.antibiotics], extras: [...here.extras, ...there.extras] })
}

export const savedItems = storedValue('aurora.salvos', cleanSaved)

export function saveForLater(kind: SavedKind, text: string): SaveResult {
  let result: SaveResult = 'falhou'
  const written = savedItems.update((items) => {
    const added = addSaved(items, kind, text)
    result = added.result
    return added.items
  })
  return written ? result : 'falhou'
}

export function forgetSaved(kind: SavedKind, text: string): boolean {
  return savedItems.update((items) => ({ ...items, [kind]: items[kind].filter((t) => t !== text) }))
}
