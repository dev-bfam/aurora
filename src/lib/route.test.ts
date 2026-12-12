import { describe, expect, it } from 'vitest'
import { parseRoute, routeHref } from './route'

describe('parseRoute', () => {
  it('abre em Receitas quando o endereço não tem seção', () => {
    expect(parseRoute('')).toEqual({ section: 'receitas' })
  })

  it('abre em Receitas quando a seção não existe', () => {
    expect(parseRoute('#/qualquer-coisa')).toEqual({ section: 'receitas' })
  })

  it('lê a seção e o item', () => {
    expect(parseRoute('#/condutas/m_c2')).toEqual({ section: 'condutas', id: 'm_c2' })
  })

  it('ignora um item com codificação quebrada em vez de travar', () => {
    expect(parseRoute('#/receitas/%E0%A4%A')).toEqual({ section: 'receitas' })
  })
})

describe('routeHref', () => {
  it('ida e volta preserva item com caracteres especiais', () => {
    const route = { section: 'receitas' as const, id: 'cefaleia/enxaqueca' }
    expect(parseRoute(routeHref(route))).toEqual(route)
  })
})
