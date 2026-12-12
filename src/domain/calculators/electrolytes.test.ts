import { describe, expect, it } from 'vitest'
import { anionGap, calciumCorrection, freeWaterDeficit, sodiumCorrection } from './electrolytes'

describe('eletrólitos: mesmos números do MedDeck', () => {
  it('déficit de água livre', () => {
    expect(freeWaterDeficit({ weightKg: 70, sodium: 155 })).toMatchObject({
      figures: [{ value: '4,50 L', label: 'de déficit total' }],
      lines: [{ text: 'Repor metade em 24h: 2250 ml' }, {}],
    })
    expect(freeWaterDeficit({ weightKg: 70, sodium: 140 })).toEqual({
      kind: 'message',
      text: 'Na ≤140, sem déficit. Verifique se é hipernatremia.',
    })
  })

  it('correção de sódio com NaCl 3% (Adrogué-Madias)', () => {
    expect(sodiumCorrection({ weightKg: 70, current: 120, target: 128, solutionMeqL: 513 })).toEqual({
      kind: 'done',
      figures: [{ value: '875 ml', label: 'da solução para chegar a 128 mEq/L' }],
      lines: [
        { text: 'Variação: 8 mEq/L (máx 8-10 em 24h!)', tone: undefined },
        { text: 'Velocidade segura: 36 ml/h por 24h' },
      ],
    })
  })

  it('correção de sódio avisa acima de 8 e alerta acima de 10 mEq/L', () => {
    const base = { weightKg: 70, current: 120, solutionMeqL: 513 }
    expect(sodiumCorrection({ ...base, target: 130 })).toMatchObject({ lines: [{ tone: 'cuidado' }, {}] })
    expect(sodiumCorrection({ ...base, target: 131 })).toMatchObject({ lines: [{ tone: 'alerta' }, {}] })
  })

  it('correção de sódio recusa o que daria volume negativo no original', () => {
    const base = { weightKg: 70, current: 120, solutionMeqL: 513 }
    expect(sodiumCorrection({ ...base, target: 115 }).kind).toBe('message')
    expect(sodiumCorrection({ ...base, current: 160, target: 165, solutionMeqL: 154 }).kind).toBe('message')
  })

  it('ânion gap e suas faixas', () => {
    expect(anionGap({ sodium: 140, chloride: 100, bicarbonate: 24 })).toMatchObject({
      figures: [{ value: '16,0 mEq/L' }],
      verdict: { text: 'AG elevado — acidose MUDPILES', tone: 'cuidado' },
    })
    expect(anionGap({ sodium: 140, chloride: 104, bicarbonate: 24 })).toMatchObject({ verdict: { text: 'AG normal' } })
    expect(anionGap({ sodium: 140, chloride: 90, bicarbonate: 10 })).toMatchObject({
      verdict: { text: 'AG muito elevado — acidose grave', tone: 'alerta' },
    })
  })

  it('cálcio corrigido pela albumina', () => {
    expect(calciumCorrection({ calcium: 8, albumin: 2.5 })).toMatchObject({
      figures: [{ value: '9,20 mg/dL' }],
      verdict: { text: 'Ca corrigido normal' },
    })
    expect(calciumCorrection({ calcium: 7.5, albumin: 3.5 })).toMatchObject({
      verdict: { text: 'Hipocalcemia', tone: 'cuidado' },
    })
  })
})
