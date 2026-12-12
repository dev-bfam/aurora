import { describe, expect, it } from 'vitest'
import { bloodGas, type BloodGasInput } from './bloodGas'

const empty: BloodGasInput = { ph: null, paco2: null, hco3: null, pao2: null, fio2: null, sodium: null, chloride: null }
const texts = (input: Partial<BloodGasInput>) => {
  const result = bloodGas({ ...empty, ...input })
  return result.kind === 'done' ? [result.verdict?.text, ...(result.lines ?? []).map((l) => l.text)] : [result.text]
}

describe('gasometria: mesma leitura do MedDeck', () => {
  it('pede pH, PaCO₂ e HCO₃', () => {
    expect(texts({ ph: 7.3 })).toEqual(['Preencha pH, PaCO₂ e HCO₃'])
  })

  it('acidose metabólica compensada', () => {
    expect(texts({ ph: 7.25, paco2: 28, hco3: 13 })).toEqual([
      'ACIDOSE (pH 7,25)',
      'Componente: Metabólica',
      'PaCO₂ esperado: 26-30 mmHg ✓',
    ])
  })

  it('acidose metabólica com acidose respiratória junto: compara com o valor sem arredondar', () => {
    const result = bloodGas({ ...empty, ph: 7.25, paco2: 30, hco3: 13 })
    expect(result).toMatchObject({
      verdict: { tone: 'alerta' },
      lines: [{}, { text: 'PaCO₂ esperado: 26-30 mmHg — Acidose resp. adicional', tone: 'alerta' }],
    })
  })

  it('acidose respiratória dentro do esperado', () => {
    expect(texts({ ph: 7.3, paco2: 60, hco3: 26 })).toEqual([
      'ACIDOSE (pH 7,30)',
      'Componente: Respiratória',
      'HCO₃ esperado: agudo 26,0 / crônico 31,0 ✓',
    ])
  })

  it('alcalose respiratória com acidose metabólica junto', () => {
    expect(texts({ ph: 7.5, paco2: 30, hco3: 16 })).toEqual([
      'ALCALOSE (pH 7,50)',
      'Componente: Respiratória',
      'HCO₃ esperado: agudo 22,0 / crônico 19,0 — Acidose metab. adicional',
    ])
  })

  it('alcalose metabólica', () => {
    expect(texts({ ph: 7.5, paco2: 48, hco3: 36 })).toEqual([
      'ALCALOSE (pH 7,50)',
      'Componente: Metabólica',
      'PaCO₂ esperado: 44-48 mmHg ✓',
    ])
  })

  it('pH normal não aponta componente; PaFi e gradiente A-a em ar ambiente', () => {
    expect(texts({ ph: 7.4, paco2: 40, hco3: 24, pao2: 90 })).toEqual([
      'pH NORMAL (pH 7,40)',
      'PaFi: 429 — normal',
      'Gradiente A-a: 10 mmHg (normal)',
    ])
  })

  it('com FiO₂ acima de 21% não calcula gradiente A-a', () => {
    expect(texts({ ph: 7.4, paco2: 40, hco3: 24, pao2: 90, fio2: 50 })).toEqual([
      'pH NORMAL (pH 7,40)',
      'PaFi: 180 — SDRA grave',
    ])
  })

  it('ânion gap só com o cloro, pela conta Na − (Cl + HCO₃)', () => {
    expect(texts({ ph: 7.4, paco2: 40, hco3: 24, sodium: 140 })).toEqual(['pH NORMAL (pH 7,40)'])
    expect(texts({ ph: 7.4, paco2: 40, hco3: 24, sodium: 140, chloride: 104 })).toEqual([
      'pH NORMAL (pH 7,40)',
      'Ânion gap: 12,0 mEq/L — AG normal',
    ])
  })
})
