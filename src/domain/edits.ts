import type { Prescription } from '../data/types'
import { twoDigits } from './numbers'

export const CONTENT_COLLECTIONS = ['minhas', 'adulto', 'pediatria', 'exames'] as const
export type ContentCollection = (typeof CONTENT_COLLECTIONS)[number]
export type Content = Readonly<Record<ContentCollection, readonly Prescription[]>>

export type Change =
  | { at: string; action: 'set'; value: Prescription }
  | { at: string; action: 'delete' }
  | { at: string; action: 'original' }

export type ItemLog = { collection: ContentCollection; id: string; changes: readonly Change[] }
export type Edits = { version: 1; items: readonly ItemLog[] }
export type ItemStatus = 'alterada' | 'nova' | 'apagada'

export const MAX_CHANGES = 30

export function emptyEdits(): Edits {
  return { version: 1, items: [] }
}

export function findLog(edits: Edits, collection: ContentCollection, id: string): ItemLog | undefined {
  return edits.items.find((log) => log.collection === collection && log.id === id)
}

function withLog(edits: Edits, log: ItemLog): Edits {
  const old = findLog(edits, log.collection, log.id)
  return { ...edits, items: old ? edits.items.map((l) => (l === old ? log : l)) : [...edits.items, log] }
}

// O registro de cada item só cresce: desfazer e voltar a uma versão são mudanças novas, para
// o histórico contar tudo o que aconteceu. A sincronização da etapa 3 parte deste formato.
// A mudança nova fica sempre depois da última do item, mesmo com o relógio deste aparelho
// atrasado ou uma mudança com data no futuro vinda de outro: senão, ao juntar por horário, a
// correção dela perderia para a mudança antiga, e a dose errada voltaria a cada sincronização.
export function record(edits: Edits, collection: ContentCollection, id: string, change: Change): Edits {
  if (change.action === 'set' && change.value.id !== id) throw new Error('A versão não é deste item')
  const before = findLog(edits, collection, id)?.changes ?? []
  const latest = Math.max(...before.map((c) => Date.parse(c.at)))
  const at = latest >= Date.parse(change.at) ? new Date(latest + 1).toISOString() : change.at
  return withLog(edits, { collection, id, changes: [...before, { ...change, at }].slice(-MAX_CHANGES) })
}

function stateOf(log: ItemLog | undefined, original: Prescription | null): Prescription | null {
  const last = log?.changes.at(-1)
  if (!last || last.action === 'original') return original
  return last.action === 'set' ? last.value : null
}

export function statusOf(log: ItemLog | undefined, hasOriginal: boolean): ItemStatus | null {
  const last = log?.changes.at(-1)
  if (!last || last.action === 'original') return null
  if (last.action === 'delete') return 'apagada'
  return hasOriginal ? 'alterada' : 'nova'
}

function applyTo(base: readonly Prescription[], logs: readonly ItemLog[]): Prescription[] {
  const byId = new Map(logs.map((log) => [log.id, log]))
  const baseIds = new Set(base.map((p) => p.id))
  const kept = base.flatMap((p) => stateOf(byId.get(p.id), p) ?? [])
  const created = logs.filter((log) => !baseIds.has(log.id)).flatMap((log) => stateOf(log, null) ?? [])
  return [...kept, ...created]
}

export function applyEdits(base: Content, edits: Edits): Content {
  const entries = CONTENT_COLLECTIONS.map((c) => [c, applyTo(base[c], edits.items.filter((l) => l.collection === c))])
  return Object.fromEntries(entries) as Record<ContentCollection, Prescription[]>
}

function byTime(a: Change, b: Change): number {
  const [x, y] = a.at === b.at ? [JSON.stringify(a), JSON.stringify(b)] : [a.at, b.at]
  if (x === y) return 0
  return x < y ? -1 : 1
}

// Junta a cópia vinda de outro aparelho sem perder nada: os dois registros de cada item viram
// um só, em ordem de horário, e a mudança mais recente decide como o item fica.
export function mergeEdits(local: Edits, incoming: Edits): Edits {
  return incoming.items.reduce((result, log) => {
    const all = [...(findLog(result, log.collection, log.id)?.changes ?? []), ...log.changes]
    const unique = [...new Map(all.map((c) => [JSON.stringify(c), c])).values()]
    return withLog(result, { ...log, changes: unique.sort(byTime).slice(-MAX_CHANGES) })
  }, local)
}

export function newId(): string {
  const random = [...crypto.getRandomValues(new Uint8Array(6))].map((b) => b.toString(36).padStart(2, '0'))
  return `u${Date.now().toString(36)}${random.join('')}`
}

// Desfazer volta ao último estado diferente do atual, e não só à penúltima mudança: a cópia
// de dois aparelhos pode trazer a mesma mudança duas vezes (apagada e apagada), e voltar uma
// só deixaria o item preso.
export function revertLast(log: ItemLog | undefined, original: Prescription | null, at: string): Change | null {
  if (!log?.changes.length) return null
  const now = JSON.stringify(stateOf(log, original))
  const earlier = log.changes.map((_, n) => stateOf({ ...log, changes: log.changes.slice(0, n) }, original))
  const before = earlier.reverse().find((state) => JSON.stringify(state) !== now)
  if (before === undefined) return null
  if (before === null) return { at, action: 'delete' }
  return before === original ? { at, action: 'original' } : { at, action: 'set', value: before }
}

export function changeLabel(log: ItemLog, index: number, hasOriginal: boolean): string {
  const change = log.changes[index]
  if (change?.action === 'delete') return 'Apagada'
  if (change?.action === 'original') return 'Voltou ao original'
  const created = index === 0 && !hasOriginal && log.changes.length < MAX_CHANGES
  return created ? 'Criada' : 'Alterada'
}

export function formatMoment(at: string): string {
  const d = new Date(at)
  return `${twoDigits(d.getDate())}/${twoDigits(d.getMonth() + 1)}/${d.getFullYear()} às ${twoDigits(d.getHours())}:${twoDigits(d.getMinutes())}`
}

export function summarize(edits: Edits, hasOriginal: (log: ItemLog) => boolean): { log: ItemLog; status: ItemStatus }[] {
  return edits.items.flatMap((log) => {
    const status = statusOf(log, hasOriginal(log))
    return status ? [{ log, status }] : []
  })
}
