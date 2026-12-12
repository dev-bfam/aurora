import { describe, expect, it } from 'vitest'
import { findPrescription } from '../data/catalog'
import { emergencyText, homeText, pediatricText } from './copyText'

function structured(id: string) {
  const p = findPrescription(id)
  if (p?.kind !== 'structured') throw new Error(`${id} não é receita estruturada`)
  return p
}

describe('texto copiado, no mesmo formato do MedDeck', () => {
  it('pronto-socorro: um item por linha, uso depois de travessão', () => {
    expect(emergencyText(structured('rx1').emergency)).toBe(
      '1) Dipirona 1 amp + Plasil 1 amp + Decadron 4mg + SF 100ml — EV lento\n' +
        '2) Dramin B6 DL 1 amp + Tramadol 100mg + SF 250ml — EV lento (se refratária)\n' +
        '3) Clorpromazina (Amplictil) ½-1 amp + SF 100ml — EV em 1h — acompanhar PA',
    )
  })

  it('receita para casa: remédio e uso em duas linhas, itens separados por linha em branco', () => {
    expect(homeText(structured('rx1').home.slice(0, 2))).toBe(
      '1) Dipirona 500mg ——— 1 cx\n1 cp VO 6/6h se dor\n\n2) Dramin 100mg ——— 1 cx\n1 cp 6/6h ou 40 gotas 6/6h',
    )
  })

  it('numeração recomeça em 1 quando só parte dos itens é copiada', () => {
    expect(homeText(structured('rx1').home.slice(2, 3))).toMatch(/^1\) Sumatriptano/)
  })

  it('pediatria: nota, e a dose calculada quando há peso', () => {
    const p = findPrescription('ped1')
    if (p?.kind !== 'pediatric') throw new Error('ped1 não é pediatria')
    expect(pediatricText(p.title, p.doses, 12)).toBe(
      'Amoxicilina suspensão 250mg/5ml\n' +
        '50mg/kg/dia ÷ 3 doses (Nelson 21ª/UpToDate). Mín 7 dias\n' +
        '→ 12kg: 4,0 ml por dose (8/8h)\n',
    )
    expect(pediatricText(p.title, p.doses, 12.3456)).toContain('→ 12,3456kg:')
    expect(pediatricText(p.title, p.doses, null)).toBe(
      'Amoxicilina suspensão 250mg/5ml\n50mg/kg/dia ÷ 3 doses (Nelson 21ª/UpToDate). Mín 7 dias\n',
    )
  })
})
