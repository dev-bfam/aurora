import { useSyncExternalStore } from 'react'
import { BASE_CONTENT, titleOfLog } from '../data/content'
import type { Prescription } from '../data/types'
import { applyEdits, type Edits, type ItemLog } from '../domain/edits'
import { bigChanges } from '../domain/prescriptionDraft'
import { type BackupData, backupFile, readBackup } from './backup'
import { mergeIncoming, readEdits, subscribeEdits } from './editsStore'
import { cleanFavorites, favoritesStore } from './favorites'
import { checkAccess, readRemote, SyncFailure, type SyncProblem, writeRemote } from './github'
import { cleanOrder, orderStore } from './order'
import { cleanProfile, profileStore } from './profile'
import { cleanSaved, savedItems } from './savedItems'
import { readItem, removeItem, writeItem } from './storage'
import { storedValue } from './storedValue'
import { mergeShared, type Shared } from './syncMerge'

const TOKEN_KEY = 'aurora.chave'
const TOKEN = /^github_pat_[A-Za-z0-9_]{20,255}$/
const CLASSIC = /^gh[pousr]_/
const DEVICE = /^[\p{L}\p{N} ._-]{1,40}$/u
const TRIES = 3
const MAX_ARRIVED = 200
const AFTER_CHANGE_MS = 3000
const BACK_IN_VIEW_MS = 60_000

export type ConnectProblem = SyncProblem | 'classica' | 'formato' | 'aparelho-nome'
export type SyncStatus = { phase: 'desligada' | 'sincronizando' | 'ok' | 'erro'; problem?: SyncProblem }
type Arrival = { key: string; kind: 'dose' | 'apagada' | 'mudou'; text: string }
type SyncState = { device: string; base: Shared | null; at: string | null; arrived: readonly Arrival[] }
const RANK: Readonly<Record<Arrival['kind'], number>> = { dose: 0, apagada: 1, mudou: 2 }

function cleanArrival(value: unknown): Arrival[] {
  const v = typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {}
  const { key, kind, text } = v
  if (typeof key !== 'string' || key.length > 100 || typeof text !== 'string' || text.length > 1000) return []
  return typeof kind === 'string' && Object.hasOwn(RANK, kind) ? [{ key, kind: kind as Arrival['kind'], text }] : []
}

function cleanShared(value: unknown): Shared | null {
  if (typeof value !== 'object' || value === null) return null
  const v = value as Record<string, unknown>
  return { favorites: cleanFavorites(v.favorites), saved: cleanSaved(v.saved), order: cleanOrder(v.order), profile: cleanProfile(v.profile) }
}

function cleanState(value: unknown): SyncState {
  const v = typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {}
  return {
    device: typeof v.device === 'string' && DEVICE.test(v.device) ? v.device : '',
    base: cleanShared(v.base),
    at: typeof v.at === 'string' && !Number.isNaN(Date.parse(v.at)) ? v.at : null,
    arrived: (Array.isArray(v.arrived) ? v.arrived.flatMap(cleanArrival) : []).slice(0, MAX_ARRIVED),
  }
}

const stateStore = storedValue('aurora.sincronia', cleanState)
export const syncState = { read: stateStore.read, use: stateStore.use }

const listeners = new Set<() => void>()
let status: SyncStatus | null = null
let running: Promise<void> | null = null
let again = false
let applying = false
let lastTry = 0

function token(): string | null {
  const stored = readItem(TOKEN_KEY)
  return stored && TOKEN.test(stored) ? stored : null
}

export function syncStatus(): SyncStatus {
  status ??= { phase: token() ? 'ok' : 'desligada' }
  return status
}

function setStatus(next: SyncStatus) {
  status = next
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useSyncStatus(): SyncStatus {
  return useSyncExternalStore(subscribe, syncStatus)
}

function localShared(): Shared {
  return { favorites: favoritesStore.read(), saved: savedItems.read(), order: orderStore.read(), profile: profileStore.read() }
}

// Compara o conteúdo, e não o texto: a ordem das receitas no registro e a das listas
// arrumadas mudam de um aparelho para o outro, e comparar o texto faria os dois regravarem um
// por cima do outro sem fim.
function canonical({ edits, favorites, saved, order, profile }: BackupData): string {
  const byKey = <T>(list: readonly T[], key: (x: T) => string) => [...list].sort((a, b) => (key(a) < key(b) ? -1 : 1))
  const sorted = (_: string, v: unknown) =>
    v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v
  const items = byKey(edits.items, (log) => `${log.collection}:${log.id}`)
  return JSON.stringify({ edits: { ...edits, items }, favorites, saved, order: byKey(order, ([key]) => key), profile }, sorted)
}

// O que chegou de outro aparelho fica na lista até ela dispensar. A dose da pediatria que mudou
// cinco vezes ou mais vem com os números, como pediria confirmação no editor.
function arrivalOf(log: ItemLog, previous: Prescription | null, current: Prescription | null): Arrival[] {
  if (JSON.stringify(previous) === JSON.stringify(current)) return []
  const key = `${log.collection}:${log.id}`
  const title = `“${titleOfLog(log)}”`
  if (!current) return [{ key, kind: 'apagada', text: `${title} (apagada)` }]
  const big = bigChanges(previous, current)
  return [big.length ? { key, kind: 'dose', text: `${title}: ${big.join(' ')} Confira.` } : { key, kind: 'mudou', text: title }]
}

function arrivals(before: Edits, after: Edits): Arrival[] {
  const was = new Map(before.items.map((log) => [`${log.collection}:${log.id}`, JSON.stringify(log.changes)]))
  const changed = after.items.filter((log) => was.get(`${log.collection}:${log.id}`) !== JSON.stringify(log.changes))
  if (!changed.length) return []
  const [old, now] = [applyEdits(BASE_CONTENT, before), applyEdits(BASE_CONTENT, after)] as const
  const find = (content: typeof old, log: ItemLog) => content[log.collection].find((p) => p.id === log.id) ?? null
  return changed.flatMap((log) => arrivalOf(log, find(old, log), find(now, log)))
}

// Uma linha por receita, a mais nova; o aviso de dose só sai quando ela dispensa, e vem
// primeiro, para não se perder numa lista longa.
function withArrivals(old: readonly Arrival[], fresh: readonly Arrival[]): Arrival[] {
  const byKey = new Map(old.map((a) => [a.key, a]))
  for (const a of fresh) {
    const kept = byKey.get(a.key)
    byKey.set(a.key, kept?.kind === 'dose' && a.kind === 'mudou' ? kept : a)
  }
  return [...byKey.values()].sort((a, b) => RANK[a.kind] - RANK[b.kind])
}

function applyIncoming(incoming: BackupData): Arrival[] {
  const before = readEdits()
  applying = true
  try {
    if (!before || !mergeIncoming(incoming.edits)) throw new SyncFailure('aparelho')
    const merged = mergeShared(stateStore.read().base, localShared(), incoming)
    const written = [
      favoritesStore.update(() => [...merged.favorites]),
      savedItems.update(() => merged.saved),
      orderStore.update(() => merged.order),
      profileStore.update(() => merged.profile),
    ]
    if (!written.every(Boolean)) throw new SyncFailure('aparelho')
  } finally {
    applying = false
  }
  return arrivals(before, readEdits() ?? before)
}

// Depois de juntar, o que está no GitHub vira a base, e o aviso do que chegou fica guardado,
// antes de enviar: se o envio falhar, o que ela mudar aqui continua contando como mudança
// deste aparelho, e o aviso de dose não se perde.
function receive(incoming: BackupData) {
  const fresh = applyIncoming(incoming)
  const saved = stateStore.update((state) => ({ ...state, base: cleanShared(incoming), arrived: withArrivals(state.arrived, fresh) }))
  if (!saved) throw new SyncFailure('aparelho')
}

// Devolve false quando a sincronização foi desligada no meio: nada mais é gravado, para não
// religar a tela nem guardar uma base que não foi combinada com o GitHub.
async function exchange(key: string, fetcher: typeof fetch): Promise<boolean> {
  for (let attempt = 1; ; attempt++) {
    const remote = await readRemote(key, fetcher)
    if (token() !== key) return false
    const incoming = remote && readBackup(remote.text)
    if (remote && !incoming) throw new SyncFailure('estragado')
    if (incoming) receive(incoming)
    const edits = readEdits()
    if (!edits) throw new SyncFailure('aparelho')
    const shared = localShared()
    const mine: BackupData = { edits, ...shared }
    try {
      if (!incoming || canonical(incoming) !== canonical(mine)) {
        await writeRemote(key, { text: backupFile(mine, new Date()).text, sha: remote?.sha ?? null, device: stateStore.read().device }, fetcher)
      }
    } catch (error) {
      if (error instanceof SyncFailure && error.problem === 'conflito' && attempt < TRIES) continue
      throw error
    }
    if (token() !== key) return false
    if (!stateStore.update((state) => ({ ...state, base: shared, at: new Date().toISOString() }))) throw new SyncFailure('aparelho')
    return true
  }
}

async function run(fetcher: typeof fetch) {
  const key = token()
  if (!key) return setStatus({ phase: 'desligada' })
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return setStatus({ phase: 'erro', problem: 'rede' })
  lastTry = Date.now()
  setStatus({ phase: 'sincronizando' })
  try {
    setStatus(await exchange(key, fetcher) ? { phase: 'ok' } : { phase: 'desligada' })
  } catch (error) {
    if (!(error instanceof SyncFailure)) console.error('Sincronização interrompida.', error)
    if (token() !== key) return setStatus({ phase: 'desligada' })
    setStatus({ phase: 'erro', problem: error instanceof SyncFailure ? error.problem : 'servidor' })
  }
}

export function syncNow(fetcher: typeof fetch = fetch): Promise<void> {
  if (running) {
    again = true
    return running
  }
  running = run(fetcher).finally(() => {
    running = null
    if (!again) return
    again = false
    void syncNow(fetcher)
  })
  return running
}

// Ligar de novo (chave nova, quando a antiga vence) mantém a base: sem ela, a primeira
// sincronização somaria os dois lados, e o que foi tirado no outro aparelho voltaria.
export async function connect(rawToken: string, rawDevice: string, fetcher: typeof fetch = fetch): Promise<ConnectProblem | null> {
  const key = rawToken.trim()
  const device = rawDevice.trim()
  if (CLASSIC.test(key)) return 'classica'
  if (!TOKEN.test(key)) return 'formato'
  if (!DEVICE.test(device)) return 'aparelho-nome'
  const problem = await checkAccess(key, fetcher)
  if (problem) return problem
  if (!stateStore.update((state) => ({ ...state, device })) || !writeItem(TOKEN_KEY, key)) return 'aparelho'
  await syncNow(fetcher)
  return null
}

export function disconnect(): boolean {
  const removed = removeItem(TOKEN_KEY)
  setStatus(removed ? { phase: 'desligada' } : { phase: 'erro', problem: 'aparelho' })
  return removed
}

export function dismissArrivals(): boolean {
  return stateStore.update((state) => ({ ...state, arrived: [] }))
}

let timer: ReturnType<typeof setTimeout> | undefined

function schedule(delay: number) {
  if (applying || !token()) return
  clearTimeout(timer)
  timer = setTimeout(() => void syncNow(), delay)
}

let started = false

// Sincroniza ao abrir o app, alguns segundos depois de cada mudança, quando a internet volta e
// quando o app volta à tela depois de um tempo (outro aparelho pode ter mudado algo).
export function startSync() {
  if (started || typeof window === 'undefined') return
  started = true
  for (const watch of [subscribeEdits, favoritesStore.subscribe, savedItems.subscribe, orderStore.subscribe, profileStore.subscribe]) {
    watch(() => schedule(AFTER_CHANGE_MS))
  }
  window.addEventListener('online', () => schedule(0))
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && Date.now() - lastTry > BACK_IN_VIEW_MS) schedule(0)
  })
  schedule(0)
}
