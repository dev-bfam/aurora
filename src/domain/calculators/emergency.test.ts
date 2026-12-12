import { describe, expect, it } from 'vitest'
import { anaphylaxis, asthma, intubation } from './emergency'
import type { Result } from './result'

function doses(result: Result) {
  if (result.kind !== 'done') return []
  return (result.blocks ?? []).flatMap((b) => b.doses.map((d) => `${d.name}: ${d.amount} (${d.detail.split(' |')[0]})`))
}

describe('sequência rápida de intubação: mesmos números do MedDeck', () => {
  it('70 kg com fentanil, propofol e succinilcolina', () => {
    expect(doses(intubation({ weightKg: 70, opioid: 'fentanil', hypnotic: 'propofol', blocker: 'succinil' }))).toEqual([
      'Lidocaína 2% (20mg/ml): 5,3 mL (105,0mg)',
      'Fentanil: 1,4-2,8 mL (70-140mcg)',
      'Propofol: 7,0-14,0 mL (70-140mg)',
      'Succinilcolina: 7,0-10,5 mL (70-105mg)',
    ])
  })

  it('70 kg com as outras opções', () => {
    expect(doses(intubation({ weightKg: 70, opioid: 'alfentanil', hypnotic: 'etomidato', blocker: 'rocuronio' })).slice(1)).toEqual([
      'Alfentanila: 12,6-37,9 mL (700-2100mcg)',
      'Etomidato: 10,5 mL (21,0mg)',
      'Rocurônio: 8,4 mL (84mg)',
    ])
    expect(doses(intubation({ weightKg: 70, opioid: 'remifentanil', hypnotic: 'cetamina', blocker: 'succinil' })).slice(1, 3)).toEqual([
      'Remifentanila: 0,70-1,40 mL (35,0-70,0mcg)',
      'Cetamina: 0,70-2,80 mL (35,0-140,0mg)',
    ])
    expect(doses(intubation({ weightKg: 70, opioid: 'fentanil', hypnotic: 'midazolam', blocker: 'succinil' }))[2]).toBe(
      'Midazolam: 2,8 mL (14,0mg)',
    )
  })

  it('arredonda a dose antes do volume onde o original arredonda', () => {
    expect(doses(intubation({ weightKg: 70.4, opioid: 'fentanil', hypnotic: 'propofol', blocker: 'succinil' })).slice(1, 3)).toEqual([
      'Fentanil: 1,4-2,8 mL (70-141mcg)',
      'Propofol: 7,0-14,1 mL (70-141mg)',
    ])
  })

  it('sem peso, não calcula', () => {
    expect(intubation({ weightKg: null, opioid: 'fentanil', hypnotic: 'propofol', blocker: 'succinil' })).toEqual({
      kind: 'message',
      text: 'Preencha o peso',
    })
  })
})

describe('anafilaxia pediátrica: mesmos números do MedDeck', () => {
  it('20 kg', () => {
    expect(doses(anaphylaxis({ weightKg: 20 }))).toEqual([
      'Adrenalina 1:1000 IM (coxa lateral): 0,20 mL (0,20mg)',
      'Hidrocortisona EV: 4,0 mL (200mg)',
      'Difenidramina EV/IM (anti-H1): 0,4 mL (20mg)',
      'Prometazina IM/EV (anti-H1): 0,20 mL (5,0mg)',
      'Salbutamol nebulização: 0,60 mL (3,0mg)',
      'SF 0,9%: 400 mL (EV rápido (20 mL/kg) — repetir se necessário)',
    ])
  })

  it('adrenalina limitada a 0,3 mg abaixo de 30 kg e a 0,5 mg a partir de 30 kg', () => {
    expect(doses(anaphylaxis({ weightKg: 29 }))[0]).toContain('0,29 mL')
    expect(doses(anaphylaxis({ weightKg: 35 }))[0]).toContain('0,35 mL')
    expect(doses(anaphylaxis({ weightKg: 60 }))[0]).toContain('0,50 mL')
  })
})

describe('crise de asma pediátrica', () => {
  it('20 kg', () => {
    expect(doses(asthma({ weightKg: 20 }))).toEqual([
      'Salbutamol nebulização: 0,60 mL + SF até 3 mL (3,0mg)',
      'Ipratrópio nebulização: 2 mL + junto ao salbutamol (500 mcg)',
      'Prednisolona VO (leve-moderada): 6,7 mL (20mg)',
      'Hidrocortisona EV (grave): 2,0 mL (100mg)',
      'MgSO4 EV: 2,0 mL de MgSO4 50% (1000mg)',
    ])
  })

  it('10 kg: salbutamol no mínimo de 2,5 mg e ipratrópio de 250 mcg', () => {
    expect(doses(asthma({ weightKg: 10 })).slice(0, 2)).toEqual([
      'Salbutamol nebulização: 0,50 mL + SF até 3 mL (2,5mg)',
      'Ipratrópio nebulização: 1 mL + junto ao salbutamol (250 mcg)',
    ])
  })
})
