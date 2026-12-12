import { describe, expect, it } from 'vitest'
import { SCORES } from '../../domain/scores'
import { computeResult, findCalculator, GROUPS, initialValues } from './catalog'

const all = GROUPS.flatMap((g) => g.calculators)

describe('lista de cálculos', () => {
  it('tem as 19 calculadoras do original, com endereços únicos e diferentes dos escores', () => {
    expect(all).toHaveLength(19)
    const ids = [...all.map((c) => c.id), ...SCORES.map((s) => s.id)]
    expect(new Set(ids).size).toBe(19 + SCORES.length)
  })

  it('sem nada digitado, nenhuma calcula; a divisão de plantão já vem com 19h e 7h', () => {
    for (const c of all) {
      const result = computeResult(c, initialValues(c))
      expect(result.kind, c.id).toBe(c.id === 'plantao' ? 'done' : 'message')
    }
  })

  it('com os números preenchidos, toda calculadora devolve resultado sem erro', () => {
    for (const c of all) {
      const values = { ...initialValues(c) }
      for (const f of c.fields) if (f.kind === 'number') values[f.key] = f.key === 'ph' ? '7,3' : '20'
      if (c.id === 'sodio') values.alvo = '30'
      expect(() => computeResult(c, values), c.id).not.toThrow()
    }
  })

  it('com um valor inválido na tela, não calcula, nem em campo opcional', () => {
    const gaso = findCalculator('gasometria')!
    const filled = { ...initialValues(gaso), ph: '7,25', paco2: '30', hco3: '13', pao2: '60' }
    expect(computeResult(gaso, filled).kind).toBe('done')
    for (const fio2 of ['abc', '0,5', '150']) {
      expect(computeResult(gaso, { ...filled, fio2 }), fio2).toEqual({
        kind: 'message',
        text: 'Corrija o valor marcado como inválido para calcular.',
      })
    }
    expect(computeResult(gaso, { ...filled, ph: '72' }).kind).toBe('message')
    expect(computeResult(gaso, { ...filled, fio2: '50' }).kind).toBe('done')
  })

  it('peso digitado com um zero a mais não vira dose', () => {
    const nora = findCalculator('noradrenalina')!
    expect(computeResult(nora, { peso: '700', dose: '0,1' }).kind).toBe('message')
    expect(computeResult(nora, { peso: '300', dose: '0,1' }).kind).toBe('done')
    const anafi = findCalculator('anafilaxia')!
    expect(computeResult(anafi, { peso: '200' }).kind).toBe('message')
    expect(computeResult(anafi, { peso: '100' }).kind).toBe('done')
  })

  it('escolha fora da lista não derruba a tela nem troca de remédio calada', () => {
    const iot = findCalculator('iot')!
    for (const opioide of ['', 'x']) {
      expect(computeResult(iot, { ...initialValues(iot), peso: '70', opioide }).kind, opioide).toBe('message')
    }
  })

  it('cada opção dos campos de escolha calcula', () => {
    const iot = findCalculator('iot')!
    for (const f of iot.fields) {
      if (f.kind !== 'select') continue
      for (const o of f.options) {
        const result = computeResult(iot, { ...initialValues(iot), peso: '70', [f.key]: o.value })
        expect(result.kind, o.value).toBe('done')
      }
    }
  })
})
