import type { Item, PediatricDose, Prescription } from '../data/types'
import { type Change, CONTENT_COLLECTIONS, type ContentCollection, type Edits, type ItemLog, MAX_CHANGES } from './edits'

// Tudo o que vem do aparelho ou de um arquivo importado passa por aqui antes de virar
// conteúdo: o armazenamento pode ter sido mexido por outra página do mesmo endereço, e o
// arquivo, por qualquer um. Só sai o que tem a forma certa, campo por campo, em objeto novo.
export const LIMITS = {
  title: 120,
  category: 60,
  cid: 40,
  text: 20000,
  drug: 300,
  directions: 2000,
  itemsPerGroup: 60,
  doses: 1,
  frequency: 100,
  notes: 2000,
  number: 100000,
} as const

export const UNITS = ['ml', 'mg', 'gt', 'jatos', 'sachê', 'cp'] as const

export function unitLabel(unit: string): string {
  return unit === 'gt' ? 'gotas' : unit
}

const KINDS: Readonly<Record<ContentCollection, readonly Prescription['kind'][]>> = {
  minhas: ['text', 'structured'],
  adulto: ['structured'],
  pediatria: ['pediatric'],
  exames: ['text'],
}

const ID = /^[a-z0-9_-]{1,40}$/
const MOMENT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/
const isMoment = (at: unknown): at is string =>
  typeof at === 'string' && MOMENT.test(at) && at < '9999' && !Number.isNaN(Date.parse(at)) && new Date(at).toISOString() === at
const MAX_LOGS = 3000

type Obj = Record<string, unknown>
type Body =
  | { kind: 'text'; text: string }
  | { kind: 'pediatric'; doses: PediatricDose[] }
  | { kind: 'structured'; emergency: Item[]; home: Item[] }

function isObj(value: unknown): value is Obj {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function text(value: unknown, max: number): string | null {
  return typeof value === 'string' && value.length <= max ? value : null
}

function filled(value: unknown, max: number): string | null {
  const t = text(value, max)
  return t !== null && t.trim() ? t : null
}

function amount(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= LIMITS.number ? value : null
}

function optional(source: Obj, key: 'cid' | 'tag' | 'route'): Partial<Record<typeof key, string>> {
  const value = filled(source[key], LIMITS.cid)
  return value === null ? {} : { [key]: value }
}

function list<T>(value: unknown, max: number, clean: (v: unknown) => T | null): T[] | null {
  if (!Array.isArray(value) || value.length > max) return null
  const out = value.map(clean)
  return out.every((v) => v !== null) ? (out as T[]) : null
}

function item(value: unknown): Item | null {
  if (!isObj(value)) return null
  const drug = filled(value.drug, LIMITS.drug)
  const directions = text(value.directions, LIMITS.directions)
  return drug === null || directions === null ? null : { drug, directions }
}

function dose(value: unknown): PediatricDose | null {
  if (!isObj(value)) return null
  const d = {
    drug: filled(value.drug, LIMITS.drug),
    mgPerKg: amount(value.mgPerKg),
    mgPerMl: amount(value.mgPerMl),
    unit: UNITS.find((u) => u === value.unit) ?? null,
    frequency: text(value.frequency, LIMITS.frequency),
    maxMg: amount(value.maxMg),
    notes: text(value.notes, LIMITS.notes),
  }
  return Object.values(d).every((v) => v !== null) ? (d as PediatricDose) : null
}

function body(source: Obj): Body | null {
  if (source.kind === 'text') {
    const t = filled(source.text, LIMITS.text)
    return t === null ? null : { kind: 'text', text: t }
  }
  if (source.kind === 'pediatric') {
    const doses = list(source.doses, LIMITS.doses, dose)
    return doses?.length ? { kind: 'pediatric', doses } : null
  }
  const emergency = list(source.emergency, LIMITS.itemsPerGroup, item)
  const home = list(source.home, LIMITS.itemsPerGroup, item)
  if (!emergency || !home || emergency.length + home.length === 0) return null
  return { kind: 'structured', emergency, home }
}

export function cleanPrescription(value: unknown, collection: ContentCollection): Prescription | null {
  if (!isObj(value) || !KINDS[collection].some((k) => k === value.kind)) return null
  const id = typeof value.id === 'string' && ID.test(value.id) ? value.id : null
  const category = filled(value.category, LIMITS.category)
  const title = filled(value.title, LIMITS.title)
  const rest = body(value)
  if (id === null || category === null || title === null || rest === null) return null
  return { id, category, title, ...optional(value, 'cid'), ...optional(value, 'tag'), ...optional(value, 'route'), ...rest } as Prescription
}

export function sameContent(a: Prescription, b: Prescription, collection: ContentCollection): boolean {
  return JSON.stringify(cleanPrescription(a, collection)) === JSON.stringify(cleanPrescription(b, collection))
}

function change(value: unknown, collection: ContentCollection, id: string): Change | null {
  if (!isObj(value) || !isMoment(value.at)) return null
  if (value.action === 'delete' || value.action === 'original') return { at: value.at, action: value.action }
  if (value.action !== 'set') return null
  const prescription = cleanPrescription(value.value, collection)
  return prescription?.id === id ? { at: value.at, action: 'set', value: prescription } : null
}

function log(value: unknown): ItemLog | null {
  if (!isObj(value)) return null
  const collection = CONTENT_COLLECTIONS.find((c) => c === value.collection)
  const id = typeof value.id === 'string' && ID.test(value.id) ? value.id : null
  if (!collection || id === null) return null
  const changes = list(value.changes, MAX_CHANGES, (c) => change(c, collection, id))
  return changes?.length ? { collection, id, changes } : null
}

export function parseEdits(value: unknown): Edits | null {
  if (!isObj(value) || value.version !== 1) return null
  const items = list(value.items, MAX_LOGS, log)
  if (!items) return null
  const keys = new Set(items.map((l) => `${l.collection}:${l.id}`))
  return keys.size === items.length ? { version: 1, items } : null
}
