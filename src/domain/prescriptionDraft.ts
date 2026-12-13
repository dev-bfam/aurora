import type { Item, PediatricDose, Prescription } from '../data/types'
import { cleanPrescription, LIMITS, unitLabel } from './contentRules'
import type { ContentCollection } from './edits'
import { fixed } from './numbers'

export type DoseDraft = Record<keyof PediatricDose, string>
export type Draft = {
  id: string
  kind: Prescription['kind']
  title: string
  category: string
  cid: string
  keep: { tag?: string; route?: string }
  text: string
  emergency: Item[]
  home: Item[]
  doses: DoseDraft[]
}
export type DraftErrors = Readonly<Record<string, string>>
type DraftResult = { ok: true; value: Prescription } | { ok: false; errors: DraftErrors }

const NUMBER_FIELDS = ['mgPerKg', 'mgPerMl', 'maxMg'] as const
const BIG_CHANGE = 5

export const EMPTY_ITEM: Item = { drug: '', directions: '' }
export const EMPTY_DOSE: DoseDraft = { drug: '', mgPerKg: '', mgPerMl: '', unit: 'ml', frequency: '', maxMg: '', notes: '' }

function decimals(value: number): number {
  return String(value).split('.')[1]?.length ?? 0
}

function number(value: number): string {
  return value ? fixed(value, decimals(value)) : ''
}

export function draftFrom(p: Prescription): Draft {
  return {
    id: p.id,
    kind: p.kind,
    title: p.title,
    category: p.category,
    cid: p.cid ?? '',
    keep: { ...(p.tag ? { tag: p.tag } : {}), ...(p.route ? { route: p.route } : {}) },
    text: p.kind === 'text' ? p.text : '',
    emergency: p.kind === 'structured' ? [...p.emergency] : [],
    home: p.kind === 'structured' ? [...p.home] : [],
    doses: p.kind === 'pediatric' ? p.doses.map((d) => ({ ...d, mgPerKg: number(d.mgPerKg), mgPerMl: number(d.mgPerMl), maxMg: number(d.maxMg) })) : [],
  }
}

export function newDraft(id: string, kind: Prescription['kind'], category: string): Draft {
  return {
    id,
    kind,
    title: '',
    category,
    cid: '',
    keep: {},
    text: '',
    emergency: kind === 'structured' ? [{ ...EMPTY_ITEM }] : [],
    home: [],
    doses: kind === 'pediatric' ? [{ ...EMPTY_DOSE }] : [],
  }
}

// "1.250" pode ser mil duzentos e cinquenta ou um vírgula vinte e cinco: número com ponto
// seguido de três casas é recusado, para nunca guardar uma dose mil vezes maior ou menor.
export function parseAmount(input: string): number | null {
  const t = input.trim()
  if (!t) return 0
  if (/^[1-9]\d{0,2}(\.\d{3})+$/.test(t) || !/^\d{1,6}([.,]\d{1,4})?$/.test(t)) return null
  const value = Number(t.replace(',', '.'))
  return value <= LIMITS.number ? value : null
}

function lengthError(value: string, max: number): string | null {
  return value.length > max ? `Use até ${max} caracteres.` : null
}

function required(value: string, max: number, empty: string): string | null {
  return value.trim() ? lengthError(value, max) : empty
}

function itemErrors(items: readonly Item[], group: string): [string, string][] {
  return items.flatMap((i, n): [string, string][] => {
    const drug = required(i.drug, LIMITS.drug, 'Escreva o remédio.')
    const directions = lengthError(i.directions, LIMITS.directions)
    return [...(drug ? [[`${group}.${n}.drug`, drug]] : []), ...(directions ? [[`${group}.${n}.directions`, directions]] : [])] as [string, string][]
  })
}

function doseErrors(doses: readonly DoseDraft[]): [string, string][] {
  return doses.flatMap((d, n) => {
    const errors: [string, string][] = []
    const drug = required(d.drug, LIMITS.drug, 'Escreva o remédio.')
    if (drug) errors.push([`doses.${n}.drug`, drug])
    for (const field of NUMBER_FIELDS) {
      if (parseAmount(d[field]) === null) errors.push([`doses.${n}.${field}`, 'Use só número, com vírgula no decimal (12,5) e sem ponto no milhar (1000), até 100000.'])
    }
    const frequency = lengthError(d.frequency, LIMITS.frequency)
    if (frequency) errors.push([`doses.${n}.frequency`, frequency])
    const notes = lengthError(d.notes, LIMITS.notes)
    if (notes) errors.push([`doses.${n}.notes`, notes])
    return errors
  })
}

function filledItems(items: readonly Item[]): Item[] {
  return items.filter((i) => i.drug.trim() || i.directions.trim()).map((i) => ({ drug: i.drug.trim(), directions: i.directions.trim() }))
}

function bodyErrors(d: Draft, emergency: Item[], home: Item[]): [string, string][] {
  if (d.kind === 'text') {
    const text = required(d.text, LIMITS.text, 'Escreva o texto.')
    return text ? [['text', text]] : []
  }
  if (d.kind === 'pediatric') return doseErrors(d.doses)
  const items = [...itemErrors(emergency, 'emergency'), ...itemErrors(home, 'home')]
  return emergency.length + home.length ? items : [['items', 'Ponha ao menos um remédio.']]
}

function candidate(d: Draft, emergency: Item[], home: Item[]): Record<string, unknown> {
  const head = { id: d.id, category: d.category.trim(), title: d.title.trim(), ...(d.cid.trim() ? { cid: d.cid.trim() } : {}), ...d.keep }
  if (d.kind === 'text') return { ...head, kind: 'text', text: d.text.trimEnd() }
  if (d.kind === 'structured') return { ...head, kind: 'structured', emergency, home }
  const doses = d.doses.map((x) => ({
    drug: x.drug.trim(),
    mgPerKg: parseAmount(x.mgPerKg),
    mgPerMl: parseAmount(x.mgPerMl),
    unit: x.unit,
    frequency: x.frequency.trim(),
    maxMg: parseAmount(x.maxMg),
    notes: x.notes.trim(),
  }))
  return { ...head, kind: 'pediatric', doses }
}

// Última barreira antes de guardar: o que o formulário montou ainda passa pelas mesmas
// regras do que vem do aparelho, para não existir receita guardada que o app não leia.
export function draftToPrescription(d: Draft, collection: ContentCollection): DraftResult {
  const emergency = filledItems(d.emergency)
  const home = filledItems(d.home)
  const head: [string, string | null][] = [
    ['title', required(d.title, LIMITS.title, 'Escreva o nome.')],
    ['category', required(d.category, LIMITS.category, 'Escolha ou escreva a categoria.')],
    ['cid', lengthError(d.cid.trim(), LIMITS.cid)],
  ]
  const errors = [...head.filter((e): e is [string, string] => e[1] !== null), ...bodyErrors(d, emergency, home)]
  if (errors.length) return { ok: false, errors: Object.fromEntries(errors) }
  const value = cleanPrescription(candidate(d, emergency, home), collection)
  return value ? { ok: true, value } : { ok: false, errors: { form: 'A receita não pôde ser montada. Confira os campos.' } }
}

function label(field: (typeof NUMBER_FIELDS)[number]): string {
  return { mgPerKg: 'mg/kg', mgPerMl: 'mg/ml', maxMg: 'dose máxima' }[field]
}

function shown(value: number): string {
  return value ? fixed(value, decimals(value)) : 'em branco'
}

function isBig(before: number, after: number): boolean {
  if (before === after) return false
  return !before || !after || after / before >= BIG_CHANGE || before / after >= BIG_CHANGE
}

// Dose de criança errada em dez vezes é o erro de digitação mais perigoso deste editor:
// mudança de cinco vezes ou mais, número apagado ou criado e troca de unidade pedem
// confirmação antes de guardar.
export function bigChanges(before: Prescription | null, after: Prescription): string[] {
  const old = before?.kind === 'pediatric' ? before.doses[0] : undefined
  const dose = after.kind === 'pediatric' ? after.doses[0] : undefined
  if (!old || !dose) return []
  const numbers = NUMBER_FIELDS.filter((f) => isBig(old[f], dose[f])).map((f) => `${dose.drug}, ${label(f)}: era ${shown(old[f])}, ficou ${shown(dose[f])}.`)
  const unit = old.unit === dose.unit ? [] : [`${dose.drug}, unidade: era ${unitLabel(old.unit)}, ficou ${unitLabel(dose.unit)}.`]
  return [...numbers, ...unit]
}
