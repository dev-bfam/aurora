import { describe, expect, it } from 'vitest'
import { findPrescription } from '../data/catalog'
import { applySwap, needsWeight, swapFor, weighText } from './mineDose'

function text(id: string): string {
  const p = findPrescription(id)
  if (p?.kind !== 'text') throw new Error(`${id} não é texto`)
  return p.text
}

const directions = (t: string) => t.split('\n').filter((l) => /TOMAR/i.test(l))

describe('dose das Minhas pelo peso', () => {
  it('IVAS pediátrico com 12 kg: as contas do original', () => {
    expect(directions(weighText(text('m_ivas3'), 12).text)).toEqual([
      'TOMAR 12 GOTAS DE 6/6 HORAS SE DOR OU FEBRE',
      'TOMAR 12 GOTAS DE 8/8 HORAS POR 5 DIAS',
      'TOMAR 5 ML DE 8/8 HORAS SE TOSSE',
      'TOMAR 12 GOTAS DE 8/8 HORAS SE NAUSEA OU VOMITOS',
      'TOMAR 4 ML POR DIA POR 5 DIAS',
    ])
  })

  it('dipirona para em 40 gotas e o xarope sobe para 10 ml a partir de 15 kg', () => {
    const lines = directions(weighText(text('m_ivas3'), 45).text)
    expect(lines[0]).toBe('TOMAR 40 GOTAS DE 6/6 HORAS SE DOR OU FEBRE')
    expect(lines[2]).toBe('TOMAR 10 ML DE 8/8 HORAS SE TOSSE')
  })

  it('meio mililitro sai com vírgula', () => {
    expect(directions(weighText(text('m_ivas3'), 13.5).text)[4]).toBe('TOMAR 4,5 ML POR DIA POR 5 DIAS')
  })

  it('a dose calculada não fica "por kg", que leria como dose multiplicada', () => {
    const lines = directions(weighText(text('m_geca2'), 12).text)
    expect(lines[0]).toBe('TOMAR 12 GOTAS DE 6/6 HORAS SE DOR OU FEBRE')
    expect(lines.at(-1)).toBe('TOMAR 12 GOTAS DE 8/8 HORAS SE NAUSEA OU VOMITO PERSISTENTE')
  })

  it('linha que já traz a faixa de peso fica como ela escreveu', () => {
    const lines = directions(weighText(text('m_geca2'), 12).text)
    expect(lines[1]).toBe('≤15KG: TOMAR 5 ML DE 8/8 HORAS SE NAUSEA OU VOMITO')
    expect(lines[2]).toBe('>15KG: TOMAR 10 ML DE 8/8 HORAS SE NAUSEA OU VOMITO')
  })

  it('Bactrim 200+40 usa 0,5 ml/kg; o frasco 400+80 não é recalculado', () => {
    expect(directions(weighText(text('m_atb9'), 12).text)[0]).toBe('TOMAR  6 ML DE 12/12 HORAS POR 7 DIAS')
    expect(weighText(text('m_itu4'), 12).text).toBe(text('m_itu4'))
  })

  it('conta feita mesmo quando o número não muda: o aviso de "sem cálculo" não pode aparecer', () => {
    const at8kg = weighText(text('m_atb6'), 8)
    expect(at8kg.text).toBe(text('m_atb6'))
    expect(at8kg.calculated).toBe(true)
    expect(weighText(text('m_itu4'), 12).calculated).toBe(false)
    expect(weighText(text('m_div1'), 12).calculated).toBe(false)
  })

  it('remédio sem regra depois de um com regra não herda a conta', () => {
    const t = '1) DIPIRONA 500 MG/ML\nTOMAR 1 GOTAS\n\n2) PARACETAMOL 200 MG/ML\nTOMAR 7 GOTAS'
    expect(weighText(t, 20).text).toBe('1) DIPIRONA 500 MG/ML\nTOMAR 20 GOTAS\n\n2) PARACETAMOL 200 MG/ML\nTOMAR 7 GOTAS')
  })

  it('o campo de peso aparece na pediatria e no xarope, não em ortopédico', () => {
    expect(needsWeight('IVAS — PEDIÁTRICO (GOTAS)', 'IVAS', '')).toBe(true)
    expect(needsWeight('AMOXICILINA 250 MG/5ML (PED)', 'ATBS', '')).toBe(true)
    expect(needsWeight('IVAS — NIMESULIDA', 'IVAS', 'SEKI XAROPE')).toBe(true)
    expect(needsWeight('ORTOPEDICO — ARTICULAR', 'ORTOPEDICO', 'DIPIRONA')).toBe(false)
  })
})

describe('trocas do original', () => {
  it('GECA: ondansetrona sai, bromoprida entra no lugar dela e sai do fim', () => {
    const swap = swapFor('m_geca2')
    if (!swap) throw new Error('sem troca')
    const out = applySwap(swap, text('m_geca2'))
    expect(out).toContain('2) BROMOPRIDA 4 MG/ML-----------------------------------1 FRASCO\nTOMAR 1 GOTAS POR KG DE 8/8 HORAS SE NAUSEA OU VOMITO\n\n3) SORO')
    expect(out).not.toMatch(/ONDANSETRONA|6\) BROMOPRIDA/)
    expect(out.endsWith('TOMAR 1 CP POR DIA POR 10 DIAS')).toBe(true)
  })

  it('IVAS: cetoprofeno sai e a prednisolona sobe para o lugar dele', () => {
    const swap = swapFor('m_ivas3')
    if (!swap) throw new Error('sem troca')
    const out = applySwap(swap, text('m_ivas3'))
    expect(out).toContain('2)PREDNISOLONA 3MG/ML---------------------------------1 FRASCO\nTOMAR 1 ML POR DIA POR 5 DIAS\n\n3)SEKI')
    expect(out).not.toMatch(/CETOPROFENO|5\)PREDNISOLONA/)
    expect(out.endsWith('TOMAR 1 GOTAS DE 8/8 HORAS SE NAUSEA OU VOMITOS')).toBe(true)
  })

  it('texto sem as duas linhas esperadas fica como está', () => {
    const swap = swapFor('m_geca2')
    if (!swap) throw new Error('sem troca')
    expect(applySwap(swap, 'outro texto')).toBe('outro texto')
  })
})
