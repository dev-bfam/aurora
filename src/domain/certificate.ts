// Texto do atestado do MedDeck (printAtestadoComDados). As frases são as do original (D13);
// o teste fixa o texto e as datas.

import cids from '../data/cid.json'

export type CidEntry = { code: string; name: string }

export const CIDS: readonly CidEntry[] = cids

export type CertificateInput = { name: string; cpf: string; days: number; cid: string; note: string; start: Date }

export type CertificateText = { name: string; cpf: string; body: readonly [string, string, string]; cid: string; note: string }

const BLANK_NAME = '___________________________________'

export function formatDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`
}

export function parseDays(input: string): number | null {
  const text = input.trim()
  if (!/^\d{1,3}$/.test(text)) return null
  const value = Number(text)
  return value >= 1 && value <= 365 ? value : null
}

export const MIN_YEAR = 2000

export function parseDateInput(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])]
  const date = new Date(year, month - 1, day)
  const exists = date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
  return exists && year >= MIN_YEAR && year <= new Date().getFullYear() + 1 ? date : null
}

export function dateInputValue(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function cidCode(value: string): string {
  const typed = value.trim()
  const chosen = CIDS.find((c) => `${c.code} — ${c.name}` === typed)
  return chosen ? chosen.code : typed
}

export function certificateText(input: CertificateInput): CertificateText {
  const end = new Date(input.start.getFullYear(), input.start.getMonth(), input.start.getDate() + input.days - 1)
  const period = input.days > 1 ? `${formatDate(input.start)} a ${formatDate(end)}` : formatDate(input.start)
  return {
    name: input.name.trim() || BLANK_NAME,
    cpf: input.cpf.trim(),
    body: ['esteve sob meus cuidados médicos e necessita de ', `${input.days} dia(s)`, ` de afastamento, a partir de ${period}.`],
    cid: cidCode(input.cid),
    note: input.note.trim(),
  }
}

const CID_BY_CATEGORY: Readonly<Record<string, string>> = {
  IVAS: 'J06.9', GECA: 'A09', ITU: 'N39.0', DOR: 'R52',
  ENXAQUECA: 'G43', ASMA: 'J45', OTITE: 'H66.9', VERTIGEM: 'H81.3',
  ALERGIA: 'T78.4', HERPES: 'B00.9', HEMORROIDA: 'I84.9', PELE: 'L00',
  ORTOPEDICO: 'M25.5', SUTURA: 'T14.1', 'COLICA NEFRETICA': 'N23',
  DRGE: 'K21', HORDEOLO: 'H00.0', AVC: 'I64', GESTANTE: 'Z34',
  GOTA: 'M10', CONJUNTIVITE: 'H10.9', TAG: 'F41.1', GINECO: 'N94.6',
  GINECOLOGIA: 'N94.6', GASTROINTESTINAL: 'A09',
}

export function suggestedCid(category: string, cid?: string): string {
  return cid || CID_BY_CATEGORY[category.toUpperCase()] || ''
}
