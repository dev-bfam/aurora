import { describe, expect, it } from 'vitest'
import { cleanOrder, mergeOrder, orderOf, withOrder } from './order'

describe('ordem guardada no aparelho', () => {
  it('guarda e troca a ordem de uma lista sem mexer nas outras', () => {
    const first = withOrder(cleanOrder(null), 'escores', ['b', 'a'])
    const both = withOrder(first, 'categorias:adulto', ['Pele'])
    expect(orderOf(withOrder(both, 'escores', ['a', 'b']), 'escores')).toEqual(['a', 'b'])
    expect(orderOf(both, 'categorias:adulto')).toEqual(['Pele'])
    expect(orderOf(both, 'nenhuma')).toEqual([])
  })

  it('o que vem do aparelho ou do arquivo entra limpo, sem chave perigosa', () => {
    const dirty = [['escores', ['a', 5, 'a', 'b']], ['__proto__', ['x']], [7, ['y']], 'lixo', ['calculadoras:Plantão', 'texto']]
    expect(cleanOrder(dirty)).toEqual([['escores', ['a', 'b']], ['__proto__', ['x']], ['calculadoras:Plantão', []]])
    expect(orderOf(cleanOrder(dirty), 'constructor')).toEqual([])
    expect(cleanOrder({ escores: ['a'] })).toEqual([])
  })

  it('a cópia de outro aparelho só traz a ordem das listas que este aparelho ainda não arrumou', () => {
    const here = withOrder(cleanOrder(null), 'escores', ['a', 'b'])
    const there = withOrder(withOrder(cleanOrder(null), 'escores', ['b', 'a']), 'categorias:minhas', ['DOR'])
    const merged = mergeOrder(here, there)
    expect(orderOf(merged, 'escores')).toEqual(['a', 'b'])
    expect(orderOf(merged, 'categorias:minhas')).toEqual(['DOR'])
  })
})
