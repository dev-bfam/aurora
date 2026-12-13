import { describe, expect, it } from 'vitest'
import { BASE_CONTENT } from '../data/content'
import { cleanPrescription, LIMITS, parseEdits, sameContent } from './contentRules'
import { CONTENT_COLLECTIONS, record, emptyEdits } from './edits'

const dose = { drug: 'Amoxicilina', mgPerKg: 50, mgPerMl: 50, unit: 'ml', frequency: '8/8h', maxMg: 500, notes: '' }
const ped = { id: 'u1', category: 'IVAS', title: 'Amoxicilina', kind: 'pediatric', doses: [dose] }

describe('regras do conteúdo que ela edita', () => {
  it('todo o conteúdo do app passa pelas regras sem mudar nada', () => {
    for (const c of CONTENT_COLLECTIONS) {
      for (const p of BASE_CONTENT[c]) expect(cleanPrescription(p, c)).toEqual(p)
    }
  })

  it('cada lista só aceita o seu tipo de receita', () => {
    expect(cleanPrescription(ped, 'pediatria')).not.toBeNull()
    expect(cleanPrescription(ped, 'adulto')).toBeNull()
    expect(cleanPrescription({ ...ped, kind: 'text', text: 'x' }, 'exames')).not.toBeNull()
    expect(cleanPrescription({ ...ped, kind: 'structured', emergency: [], home: [] }, 'adulto')).toBeNull()
  })

  it('recusa campo vazio, longo demais, número inválido e unidade desconhecida', () => {
    expect(cleanPrescription({ ...ped, title: '  ' }, 'pediatria')).toBeNull()
    expect(cleanPrescription({ ...ped, title: 'x'.repeat(LIMITS.title + 1) }, 'pediatria')).toBeNull()
    for (const mgPerKg of [-1, Number.NaN, Infinity, '50', LIMITS.number + 1]) {
      expect(cleanPrescription({ ...ped, doses: [{ ...dose, mgPerKg }] }, 'pediatria')).toBeNull()
    }
    expect(cleanPrescription({ ...ped, doses: [{ ...dose, unit: 'litro' }] }, 'pediatria')).toBeNull()
    expect(cleanPrescription({ ...ped, id: '../x' }, 'pediatria')).toBeNull()
  })

  it('deixa de fora o que não é campo de receita', () => {
    const tampered = JSON.parse('{"__proto__":{"admin":true},"onclick":"x","id":"u1","category":"A","title":"B","kind":"text","text":"c"}')
    const clean = cleanPrescription(tampered, 'minhas')
    expect(clean).toEqual({ id: 'u1', category: 'A', title: 'B', kind: 'text', text: 'c' })
    expect(({} as Record<string, unknown>).admin).toBeUndefined()
  })

  it('compara conteúdo sem depender da ordem dos campos', () => {
    const a = { id: 'u1', category: 'A', title: 'B', kind: 'text', text: 'c' } as const
    const b = { text: 'c', kind: 'text', title: 'B', category: 'A', id: 'u1' } as const
    expect(sameContent(a, b, 'minhas')).toBe(true)
    expect(sameContent(a, { ...b, text: 'd' }, 'minhas')).toBe(false)
  })

  it('lê de volta o que foi guardado, e recusa registro estragado', () => {
    const edits = record(emptyEdits(), 'pediatria', 'u1', { at: '2026-12-12T10:00:00.000Z', action: 'set', value: cleanPrescription(ped, 'pediatria')! })
    expect(parseEdits(JSON.parse(JSON.stringify(edits)))).toEqual(edits)
    const item = edits.items[0]!
    expect(parseEdits({ ...edits, version: 2 })).toBeNull()
    expect(parseEdits({ ...edits, items: [item, item] })).toBeNull()
    expect(parseEdits({ ...edits, items: [{ ...item, id: 'outro' }] })).toBeNull()
    expect(parseEdits({ ...edits, items: [{ ...item, changes: [{ at: 'ontem', action: 'delete' }] }] })).toBeNull()
    expect(parseEdits({ ...edits, items: [{ ...item, collection: 'senhas' }] })).toBeNull()
  })

  it('recusa data impossível e data no ano 9999, que travariam o registro', () => {
    const edits = record(emptyEdits(), 'minhas', 'u1', { at: '2026-12-12T10:00:00.000Z', action: 'delete' })
    const at = (when: string) => ({ ...edits, items: [{ ...edits.items[0]!, changes: [{ at: when, action: 'delete' }] }] })
    expect(parseEdits(at('2026-19-01T10:00:00.000Z'))).toBeNull()
    expect(parseEdits(at('9999-12-31T23:59:59.999Z'))).toBeNull()
    expect(parseEdits(at('2026-12-12T10:00:00.000Z'))).not.toBeNull()
  })
})

describe('revisão independente: regras', () => {
  it('receita de pediatria tem um remédio só, para o texto copiado dizer de qual remédio é a dose', () => {
    expect(cleanPrescription({ ...ped, doses: [dose, dose] }, 'pediatria')).toBeNull()
  })

  it('horário guardado sempre com milésimos, para a ordem por texto ser a ordem no tempo', () => {
    const at = (moment: string) => ({ version: 1, items: [{ collection: 'minhas', id: 'm1', changes: [{ at: moment, action: 'delete' }] }] })
    expect(parseEdits(at('2026-12-12T10:00:00.000Z'))).not.toBeNull()
    expect(parseEdits(at('2026-12-12T10:00:00Z'))).toBeNull()
    expect(parseEdits(at('2026-12-12T10:00:00.5Z'))).toBeNull()
  })
})
