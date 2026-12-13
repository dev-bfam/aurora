import { describe, expect, it } from 'vitest'
import { BASE_CONTENT } from '../data/content'
import type { PediatricDose, Prescription } from '../data/types'
import { cleanPrescription } from './contentRules'
import { CONTENT_COLLECTIONS } from './edits'
import { bigChanges, type Draft, draftFrom, draftToPrescription, EMPTY_DOSE, newDraft, parseAmount } from './prescriptionDraft'

const errorsOf = (d: Draft, c: Parameters<typeof draftToPrescription>[1]) => {
  const result = draftToPrescription(d, c)
  return result.ok ? {} : result.errors
}

describe('formulário de receita', () => {
  it('abrir e salvar sem mexer em nada devolve cada receita do app igual', () => {
    for (const c of CONTENT_COLLECTIONS) {
      for (const p of BASE_CONTENT[c]) expect(draftToPrescription(draftFrom(p), c)).toEqual({ ok: true, value: cleanPrescription(p, c) })
    }
  })

  it('lê número com vírgula ou ponto no decimal e vazio como zero', () => {
    expect(parseAmount('12,5')).toBe(12.5)
    expect(parseAmount('12.5')).toBe(12.5)
    expect(parseAmount('1000')).toBe(1000)
    expect(parseAmount(' ')).toBe(0)
    for (const bad of ['-1', '1e3', 'abc', '1.2.3', '0x10', '1 0', '2000000']) expect(parseAmount(bad)).toBeNull()
  })

  it('aponta o campo que falta ou está errado', () => {
    expect(Object.keys(errorsOf(newDraft('u1', 'text', ''), 'minhas'))).toEqual(['title', 'category', 'text'])
    const structured = { ...newDraft('u1', 'structured', 'DOR'), title: 'Dor' }
    expect(errorsOf(structured, 'adulto')).toEqual({ items: 'Ponha ao menos um remédio.' })
    const noDrug = { ...structured, home: [{ drug: '', directions: '1 cp 8/8h' }] }
    expect(Object.keys(errorsOf(noDrug, 'adulto'))).toEqual(['home.0.drug'])
    const ped = { ...newDraft('u1', 'pediatric', 'IVAS'), title: 'X', doses: [{ ...EMPTY_DOSE, drug: 'Amoxicilina', mgPerKg: '5O' }] }
    expect(Object.keys(errorsOf(ped, 'pediatria'))).toEqual(['doses.0.mgPerKg'])
  })

  it('linha de remédio deixada em branco não entra na receita', () => {
    const d = { ...newDraft('u1', 'structured', 'DOR'), title: 'Dor', emergency: [{ drug: '', directions: ' ' }], home: [{ drug: ' Dipirona ', directions: '' }] }
    const result = draftToPrescription(d, 'adulto')
    expect(result.ok && result.value).toMatchObject({ emergency: [], home: [{ drug: 'Dipirona', directions: '' }] })
  })

  it('pede confirmação quando um número da dose muda cinco vezes ou mais', () => {
    const before = BASE_CONTENT.pediatria.find((p) => p.kind === 'pediatric' && p.doses[0]!.mgPerKg > 0)!
    if (before.kind !== 'pediatric') throw new Error('sem dose')
    const dose = before.doses[0]!
    const times = (k: number): Prescription => ({ ...before, doses: [{ ...dose, mgPerKg: dose.mgPerKg * k }] })
    expect(bigChanges(before, times(10))).toHaveLength(1)
    expect(bigChanges(before, times(0.1))).toHaveLength(1)
    expect(bigChanges(before, times(2))).toEqual([])
    expect(bigChanges(null, times(10))).toEqual([])
  })
})

describe('revisão independente: números e trava de dose', () => {
  const ped = (dose: Partial<PediatricDose>): Prescription => ({
    id: 'u1',
    category: 'IVAS',
    title: 'X',
    kind: 'pediatric',
    doses: [{ drug: 'Amoxicilina', mgPerKg: 50, mgPerMl: 50, unit: 'ml', frequency: '8/8h', maxMg: 500, notes: '', ...dose }],
  })

  it('zero antes do ponto é decimal, não milhar', () => {
    expect(parseAmount('0.250')).toBe(0.25)
    expect(parseAmount('0.003')).toBe(0.003)
  })

  it('ponto seguido de três casas é ambíguo e é recusado com explicação', () => {
    expect(parseAmount('1.000')).toBeNull()
    expect(parseAmount('1.250')).toBeNull()
    const d = { ...newDraft('u1', 'pediatric', 'IVAS'), title: 'X', doses: [{ ...EMPTY_DOSE, drug: 'A', maxMg: '1.000' }] }
    expect(errorsOf(d, 'pediatria')['doses.0.maxMg']).toMatch(/vírgula/)
  })

  it('apagar a dose máxima, criar uma, zerar mg/kg ou trocar a unidade pede confirmação', () => {
    expect(bigChanges(ped({}), ped({ maxMg: 0 }))).toHaveLength(1)
    expect(bigChanges(ped({ maxMg: 0 }), ped({ maxMg: 50 }))).toHaveLength(1)
    expect(bigChanges(ped({}), ped({ mgPerKg: 0 }))).toHaveLength(1)
    expect(bigChanges(ped({}), ped({ unit: 'cp' }))).toHaveLength(1)
    expect(bigChanges(ped({}), ped({ maxMg: 600 }))).toEqual([])
  })
})
