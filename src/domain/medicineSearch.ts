import { normalize } from '../data/catalog'
import type { Prescription } from '../data/types'
import type { Content } from './edits'

export type MedicineHit = { name: string; directions: string; context: string; source: string }

export const MIN_QUERY = 2
const MAX_HITS = 40

function entries(p: Prescription): MedicineHit[] {
  if (p.kind === 'pediatric') {
    return p.doses.map((d) => {
      const dose = `${d.mgPerKg ? `${d.mgPerKg} mg/kg` : ''}${d.frequency ? ` — ${d.frequency}` : ''}`
      return { name: `${d.drug} — ${p.title}`, directions: `${dose}. ${d.notes}`.trim(), context: p.category, source: 'Pediatria' }
    })
  }
  if (p.kind === 'text') return [{ name: p.title, directions: p.text, context: p.category, source: 'Minhas' }]
  return [
    ...p.emergency.map((i) => ({ name: i.drug, directions: i.directions, context: p.title, source: 'PS/EV' })),
    ...p.home.map((i) => ({ name: i.drug, directions: i.directions, context: p.title, source: 'Receita casa' })),
  ]
}

export function medicineIndex(content: Content): MedicineHit[] {
  return [...content.adulto, ...content.pediatria, ...content.minhas.filter((p) => p.kind === 'text')].flatMap(entries)
}

export function searchMedicines(query: string, index: readonly MedicineHit[]): MedicineHit[] {
  const words = normalize(query).trim().split(/\s+/).filter(Boolean)
  const first = words[0]
  if (!first || normalize(query).trim().length < MIN_QUERY) return []
  const found = index.filter((h) => {
    const text = normalize(`${h.name} ${h.directions} ${h.context}`)
    return words.every((w) => text.includes(w))
  })
  const inName = (h: MedicineHit) => (normalize(h.name).includes(first) ? 0 : 1)
  return [...found].sort((a, b) => inName(a) - inName(b)).slice(0, MAX_HITS)
}

export function hitText(hit: MedicineHit): string {
  return (hit.name + (hit.directions ? ` — ${hit.directions}` : '')).trim()
}

export const WEB_SOURCES: readonly { label: string; url: (query: string) => string }[] = [
  { label: 'Whitebook', url: (q) => `https://whitebook.pebmed.com.br/busca?termo=${encodeURIComponent(q)}` },
  { label: 'WeMeds', url: (q) => `https://wemeds.com.br/busca?q=${encodeURIComponent(q)}` },
  { label: 'Bulário Anvisa', url: (q) => `https://consultas.anvisa.gov.br/#/bulario/q/?nomeProduto=${encodeURIComponent(q)}` },
  { label: 'Medscape', url: (q) => `https://reference.medscape.com/search/?q=${encodeURIComponent(q)}` },
  { label: 'Google', url: (q) => `https://www.google.com/search?q=${encodeURIComponent(q)}+posologia+dose+bula` },
]
