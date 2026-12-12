import { describe, expect, it } from 'vitest'
import { parseRoute, routeHref } from './route'

describe('parseRoute', () => {
  it('abre no Plantão quando o endereço não tem seção', () => {
    expect(parseRoute('')).toEqual({ section: 'plantao' })
  })

  it('abre no Plantão quando a seção não existe', () => {
    expect(parseRoute('#/qualquer-coisa')).toEqual({ section: 'plantao' })
  })

  it('lê a seção e o item', () => {
    expect(parseRoute('#/calculos/iot')).toEqual({ section: 'calculos', id: 'iot' })
  })

  it('ignora um item com codificação quebrada em vez de travar', () => {
    expect(parseRoute('#/calculos/%E0%A4%A')).toEqual({ section: 'calculos' })
  })
})

describe('routeHref', () => {
  it('ida e volta preserva item com caracteres especiais', () => {
    const route = { section: 'calculos' as const, id: 'cefaleia/enxaqueca' }
    expect(parseRoute(routeHref(route))).toEqual(route)
  })
})
