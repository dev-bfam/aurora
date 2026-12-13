import type { Content, ContentCollection, ItemLog } from '../domain/edits'
import { CATALOG, COLLECTIONS } from './catalog'
import { EXAM_TEMPLATES } from './examTemplates'
import type { Prescription } from './types'

export const EXAM_CATEGORY = 'Exame físico'

export const LIST_NAME = { ...Object.fromEntries(COLLECTIONS.map((c) => [c.id, c.label])), exames: EXAM_CATEGORY } as Readonly<Record<ContentCollection, string>>

export const BASE_CONTENT: Content = {
  ...CATALOG,
  exames: EXAM_TEMPLATES.map((t) => ({ id: t.id, category: EXAM_CATEGORY, title: t.label, kind: 'text', text: t.text })),
}

const ORIGINALS = new Map(Object.entries(BASE_CONTENT).flatMap(([c, list]) => list.map((p) => [`${c}:${p.id}`, p] as const)))

export function originalOf(collection: ContentCollection, id: string): Prescription | null {
  return ORIGINALS.get(`${collection}:${id}`) ?? null
}

export function titleOfLog(log: ItemLog): string {
  const last = [...log.changes].reverse().find((c) => c.action === 'set')
  return last?.action === 'set' ? last.value.title : (originalOf(log.collection, log.id)?.title ?? log.id)
}
