import { describe, expect, it } from 'vitest'
import { findPrescription } from '../data/catalog'
import type { PediatricDose } from '../data/types'
import { formatDose, parseWeight, pediatricDose } from './pediatricDose'

const dose = (over: Partial<PediatricDose>): PediatricDose => ({
  drug: 'Teste', mgPerKg: 10, mgPerMl: 50, unit: 'ml', frequency: '8/8h', maxMg: 0, notes: '', ...over,
})

function firstDoseOf(id: string): PediatricDose {
  const p = findPrescription(id)
  if (p?.kind !== 'pediatric' || !p.doses[0]) throw new Error(`${id} não é pediatria`)
  return p.doses[0]
}

describe('pediatricDose — mesma conta do MedDeck', () => {
  it('suspensão em ml: amoxicilina, 12 kg dá 4,0 ml', () => {
    expect(pediatricDose(firstDoseOf('ped1'), 12)).toEqual({ amount: 4, unit: 'ml' })
  })

  it('suspensão em ml: amoxicilina, 40 kg para na dose máxima de 500 mg, 10,0 ml', () => {
    expect(pediatricDose(firstDoseOf('ped1'), 40)).toEqual({ amount: 10, unit: 'ml' })
  })

  it('gotas: dipirona, 10 kg dá 10 gotas (20 gotas por ml)', () => {
    expect(pediatricDose(firstDoseOf('ped7'), 10)).toEqual({ amount: 10, unit: 'gotas' })
  })

  it('gotas: dipirona, 50 kg para na dose máxima do cálculo, 40 gotas', () => {
    expect(pediatricDose(firstDoseOf('ped7'), 50)).toEqual({ amount: 40, unit: 'gotas' })
  })

  it('mg: ceftriaxona, 15 kg dá 750 mg', () => {
    expect(pediatricDose(firstDoseOf('ped6'), 15)).toEqual({ amount: 750, unit: 'mg' })
  })

  it('unidade sem conta (jatos) não calcula', () => {
    expect(pediatricDose(firstDoseOf('ped11'), 20)).toBeNull()
  })

  it('sem peso, peso zero ou negativo não calcula', () => {
    expect(pediatricDose(dose({}), 0)).toBeNull()
    expect(pediatricDose(dose({}), -5)).toBeNull()
    expect(pediatricDose(dose({}), Number.NaN)).toBeNull()
  })

  it('gotas sem concentração não calcula, em vez de mostrar "Infinity"', () => {
    expect(pediatricDose(dose({ unit: 'gt', mgPerMl: 0 }), 10)).toBeNull()
  })

  it('arredonda ml como o original: uma casa decimal', () => {
    expect(pediatricDose(dose({ mgPerKg: 1, mgPerMl: 3 }), 10)).toEqual({ amount: 3.3, unit: 'ml' })
  })
})

describe('formatDose', () => {
  it('escreve com vírgula decimal', () => {
    expect(formatDose({ amount: 4, unit: 'ml' })).toBe('4,0 ml')
    expect(formatDose({ amount: 10, unit: 'gotas' })).toBe('10 gotas')
  })

  it('não separa milhar: "1.000 mg" seria lido como 1 mg por quem vem do MedDeck', () => {
    expect(formatDose({ amount: 1000, unit: 'mg' })).toBe('1000 mg')
    expect(formatDose({ amount: 1250.5, unit: 'ml' })).toBe('1250,5 ml')
  })
})

describe('parseWeight', () => {
  it('aceita vírgula ou ponto', () => {
    expect(parseWeight('12,5')).toBe(12.5)
    expect(parseWeight('12.5')).toBe(12.5)
  })

  it('recusa vazio, texto, zero e acima de 200 kg', () => {
    for (const bad of ['', '  ', 'abc', '0', '-3', '250']) expect(parseWeight(bad)).toBeNull()
  })

  it('recusa número em outra base ou notação, que o campo do original também recusava', () => {
    for (const bad of ['0x10', '0b1010', '1e1', '12,5,3', '.5']) expect(parseWeight(bad)).toBeNull()
  })
})
