import type { Content, ContentCollection } from '../domain/edits'
import { CATALOG } from './catalog'
import { EXAM_TEMPLATES } from './examTemplates'
import type { Prescription } from './types'

const EXAM_CATEGORY = 'Exame físico'

export const BASE_CONTENT: Content = {
  ...CATALOG,
  exames: EXAM_TEMPLATES.map((t) => ({ id: t.id, category: EXAM_CATEGORY, title: t.label, kind: 'text', text: t.text })),
}

const ORIGINALS = new Map(Object.entries(BASE_CONTENT).flatMap(([c, list]) => list.map((p) => [`${c}:${p.id}`, p] as const)))

export function originalOf(collection: ContentCollection, id: string): Prescription | null {
  return ORIGINALS.get(`${collection}:${id}`) ?? null
}
