import { describe, expect, it } from 'vitest'
import { dobutamine, drip, fentanyl, midazolam, noradrenaline, parkland, transfusion } from './infusion'

describe('infusões: mesmos números do MedDeck', () => {
  it('gotejamento: 500 ml em 6 h', () => {
    expect(drip({ volumeMl: 500, hours: 6 })).toEqual({
      kind: 'done',
      figures: [
        { value: '28', label: 'gotas/min' },
        { value: '83', label: 'microgotas/min' },
      ],
      lines: [{ text: 'Vazão: 83 ml/h' }],
    })
  })

  it('noradrenalina 0,1 mcg/kg/min em 70 kg: 64 mcg/ml', () => {
    expect(noradrenaline({ weightKg: 70, dose: 0.1 })).toEqual({
      kind: 'done',
      figures: [{ value: '6,6 ml/h', label: 'em BIC' }],
      lines: [{ text: '7,0 mcg/min • Diluição 4 amp em 250ml' }],
    })
  })

  it('dobutamina 5 mcg/kg/min em 70 kg: 1000 mcg/ml', () => {
    expect(dobutamine({ weightKg: 70, dose: 5 })).toMatchObject({
      figures: [{ value: '21,0 ml/h' }],
      lines: [{ text: '350 mcg/min • Diluição 1 amp em 250ml' }],
    })
  })

  it('midazolam 1 mcg/kg/min em 70 kg: 1500 mcg/ml, duas casas', () => {
    expect(midazolam({ weightKg: 70, dose: 1 })).toMatchObject({
      figures: [{ value: '2,80 ml/h' }],
      lines: [{ text: '70 mcg/min • Diluição 5 amp em 50ml' }],
    })
  })

  it('fentanil 2 mcg/kg/h em 70 kg: diluído e puro', () => {
    expect(fentanyl({ weightKg: 70, dose: 2 })).toMatchObject({
      figures: [{ value: '28,0 ml/h' }, { value: '2,80 ml/h' }],
      lines: [{ text: '140 mcg/h' }],
    })
  })

  it('Parkland: 70 kg com 20% de superfície queimada', () => {
    expect(parkland({ weightKg: 70, burnedPercent: 20 })).toMatchObject({
      figures: [{ value: '5600 ml' }],
      lines: [
        { text: '1ª 8h: 2800 ml (350 ml/h)' },
        { text: 'Próximas 16h: 2800 ml (175 ml/h)' },
        { text: 'Meta diurese: 35-70 ml/h' },
      ],
    })
  })

  it('transfusão: arredonda para cima e acerta o plural', () => {
    expect(transfusion({ hb: 6.5, target: 8 })).toMatchObject({
      figures: [{ value: '2', label: 'concentrados de hemácias' }],
    })
    expect(transfusion({ hb: 7, target: 8 })).toMatchObject({
      figures: [{ value: '1', label: 'concentrado de hemácias' }],
    })
    expect(transfusion({ hb: 8, target: 8 })).toEqual({ kind: 'message', text: 'Hb atual já ≥ alvo' })
  })

  it('transfusão: diferença exata de 1 g/dL pede 1 CH, apesar do erro de ponto flutuante (8,3 − 7,3)', () => {
    for (const [hb, target] of [[7.3, 8.3], [6.3, 8.3], [7.8, 8.8]] as const) {
      const expected = String(Math.round(target - hb))
      expect(transfusion({ hb, target }), `${hb} → ${target}`).toMatchObject({ figures: [{ value: expected }] })
    }
    expect(transfusion({ hb: 7.26, target: 8.3 })).toMatchObject({ figures: [{ value: '2' }] })
  })

  it('campo vazio pede para preencher, sem calcular', () => {
    expect(noradrenaline({ weightKg: 70, dose: null })).toEqual({ kind: 'message', text: 'Preencha os campos' })
  })
})
