import { describe, expect, it } from 'vitest'
import { bodyMassIndex, bodySurface, creatinineClearance } from './body'

describe('medidas e função renal: mesmos números do MedDeck', () => {
  it('superfície corporal por Mosteller', () => {
    expect(bodySurface({ weightKg: 70, heightCm: 170 })).toMatchObject({ figures: [{ value: '1,82 m²' }] })
  })

  it('Cockcroft-Gault, com o fator 0,85 para mulher e as faixas de DRC', () => {
    const base = { age: 60, weightKg: 70, creatinine: 1 }
    expect(creatinineClearance({ ...base, sex: 'M' })).toEqual({
      kind: 'done',
      figures: [{ value: '78 ml/min' }],
      verdict: { text: 'Levemente reduzido (G2)', tone: undefined },
    })
    expect(creatinineClearance({ ...base, sex: 'F' })).toMatchObject({ figures: [{ value: '66 ml/min' }] })
    expect(creatinineClearance({ ...base, creatinine: 2, sex: 'M' })).toMatchObject({
      figures: [{ value: '39 ml/min' }],
      verdict: { text: 'DRC G3b — moderado-grave', tone: 'cuidado' },
    })
    expect(creatinineClearance({ ...base, creatinine: 5, sex: 'M' })).toMatchObject({
      figures: [{ value: '16 ml/min' }],
      verdict: { text: 'DRC G4 — grave', tone: 'alerta' },
    })
    expect(creatinineClearance({ ...base, creatinine: 6, sex: 'M' })).toMatchObject({
      verdict: { text: 'DRC G5 — falência', tone: 'alerta' },
    })
  })

  it('IMC classifica pelo valor mostrado, como o original', () => {
    expect(bodyMassIndex({ weightKg: 70, heightCm: 170 })).toMatchObject({
      figures: [{ value: '24,2 kg/m²' }],
      verdict: { text: 'Eutrófico' },
    })
    expect(bodyMassIndex({ weightKg: 72.13, heightCm: 170 })).toMatchObject({
      figures: [{ value: '25,0 kg/m²' }],
      verdict: { text: 'Sobrepeso', tone: 'cuidado' },
    })
    expect(bodyMassIndex({ weightKg: 130, heightCm: 170 })).toMatchObject({
      verdict: { text: 'Obesidade III (mórbida)', tone: 'alerta' },
    })
  })
})
