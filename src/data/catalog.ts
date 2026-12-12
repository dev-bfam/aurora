import adultData from './adult.json'
import mineData from './mine.json'
import pediatricData from './pediatric.json'
import type { Item, PediatricDose, Prescription } from './types'

export const COLLECTIONS = [
  { id: 'minhas', label: 'Minhas' },
  { id: 'adulto', label: 'Adulto' },
  { id: 'pediatria', label: 'Pediatria' },
] as const

export type CollectionId = (typeof COLLECTIONS)[number]['id']

type RawEntry = {
  id: string
  category: string
  title: string
  cid?: string
  tag?: string
  route?: string
  emergency?: Item[]
  home?: Item[]
  text?: string
  doses?: PediatricDose[]
}

function toPrescription({ emergency, home, text, doses, ...base }: RawEntry): Prescription {
  if (doses) return { ...base, kind: 'pediatric', doses }
  if (text !== undefined) return { ...base, kind: 'text', text }
  return { ...base, kind: 'structured', emergency: emergency ?? [], home: home ?? [] }
}

export const CATALOG: Record<CollectionId, readonly Prescription[]> = {
  minhas: (mineData as RawEntry[]).map(toPrescription),
  adulto: (adultData as RawEntry[]).map(toPrescription),
  pediatria: (pediatricData as RawEntry[]).map(toPrescription),
}

export const CONDUCTS = CATALOG.minhas.filter((p) => p.category === 'CONDUTAS')
export const SHIFT_PRESCRIPTIONS = CATALOG.minhas.filter((p) => p.category !== 'CONDUTAS')

const MINE_IDS = new Set(CATALOG.minhas.map((p) => p.id))

export function isMine(p: Prescription): boolean {
  return MINE_IDS.has(p.id)
}

export function findPrescription(id: string): Prescription | undefined {
  return Object.values(CATALOG).flat().find((p) => p.id === id)
}

export function categoriesOf(list: readonly Prescription[]): string[] {
  return [...new Set(list.map((p) => p.category))]
}

export function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

function searchableText(p: Prescription): string {
  const parts = [p.title, p.category, p.tag ?? '', p.cid ?? '']
  if (p.kind === 'structured') parts.push(...[...p.emergency, ...p.home].map((i) => i.drug + ' ' + i.directions))
  if (p.kind === 'text') parts.push(p.text)
  if (p.kind === 'pediatric') parts.push(...p.doses.map((d) => d.drug + ' ' + d.notes))
  return normalize(parts.join(' '))
}

export function filterPrescriptions(
  list: readonly Prescription[],
  filter: { query: string; category: string },
): Prescription[] {
  const words = normalize(filter.query).split(/\s+/).filter(Boolean)
  return list.filter((p) => {
    if (filter.category && p.category !== filter.category) return false
    const text = searchableText(p)
    return words.every((w) => text.includes(w))
  })
}
