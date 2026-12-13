import { useSyncExternalStore } from 'react'
import { BASE_CONTENT, originalOf } from '../data/content'
import type { Prescription } from '../data/types'
import { parseEdits, sameContent } from '../domain/contentRules'
import { applyEdits, type Change, type Content, type ContentCollection, type Edits, emptyEdits, findLog, mergeEdits, record, revertLast } from '../domain/edits'
import { readItem, writeItem } from './storage'

const EDITS_KEY = 'aurora.edicoes'

type Stored = { edits: Edits; unreadable: boolean }
type Snapshot = Stored & { content: Content }

let current: Snapshot | null = null
let persistenceAsked = false
const listeners = new Set<() => void>()

function parseStored(raw: string): Edits | null {
  try {
    return parseEdits(JSON.parse(raw))
  } catch (error) {
    console.error('As edições guardadas no aparelho não são um registro válido.', error)
    return null
  }
}

function readStored(): Stored {
  const raw = readItem(EDITS_KEY)
  const edits = raw === null ? emptyEdits() : parseStored(raw)
  return edits ? { edits, unreadable: false } : { edits: emptyEdits(), unreadable: true }
}

function snapshot(): Snapshot {
  if (!current) {
    const stored = readStored()
    current = { ...stored, content: applyEdits(BASE_CONTENT, stored.edits) }
  }
  return current
}

function notify() {
  for (const listener of listeners) listener()
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== null && event.key !== EDITS_KEY) return
    current = null
    notify()
  })
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function askPersistence() {
  if (persistenceAsked) return
  persistenceAsked = true
  navigator.storage?.persist?.().catch((error: unknown) => console.error('O navegador não guardou de forma permanente.', error))
}

// Toda gravação parte do que está guardado agora, e não do que esta janela leu antes: outra
// janela aberta pode ter salvo no meio. Registro que não se lê (estragado, ou gravado por
// uma versão mais nova do app) nunca é sobrescrito: as edições ficam bloqueadas.
function commit(next: (edits: Edits) => Edits | null): boolean {
  const stored = readStored()
  const edits = stored.unreadable ? null : next(stored.edits)
  if (!edits || !writeItem(EDITS_KEY, JSON.stringify(edits))) return false
  current = { edits, unreadable: false, content: applyEdits(BASE_CONTENT, edits) }
  notify()
  askPersistence()
  return true
}

function now(): string {
  return new Date().toISOString()
}

function recordChange(collection: ContentCollection, id: string, change: Change): boolean {
  return commit((edits) => record(edits, collection, id, change))
}

export { subscribe as subscribeEdits }

export function readEdits(): Edits | null {
  const stored = readStored()
  return stored.unreadable ? null : stored.edits
}

export function useEditsState(): Snapshot {
  return useSyncExternalStore(subscribe, snapshot)
}

export function useContent(): Content {
  return useEditsState().content
}

export function mergeIncoming(incoming: Edits): boolean {
  return commit((edits) => mergeEdits(edits, incoming))
}

export function saveItem(collection: ContentCollection, value: Prescription): boolean {
  const original = originalOf(collection, value.id)
  if (original && sameContent(value, original, collection)) return restoreOriginal(collection, value.id)
  return recordChange(collection, value.id, { at: now(), action: 'set', value })
}

export function deleteItem(collection: ContentCollection, id: string): boolean {
  return recordChange(collection, id, { at: now(), action: 'delete' })
}

export function restoreOriginal(collection: ContentCollection, id: string): boolean {
  return recordChange(collection, id, { at: now(), action: 'original' })
}

export function reuseChange(collection: ContentCollection, id: string, change: Change): boolean {
  return recordChange(collection, id, { ...change, at: now() })
}

export function undoLast(collection: ContentCollection, id: string): boolean {
  return commit((edits) => {
    const change = revertLast(findLog(edits, collection, id), originalOf(collection, id), now())
    return change && record(edits, collection, id, change)
  })
}
