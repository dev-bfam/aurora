import { describe, expect, it } from 'vitest'
import { favoritesFirst, loadFavorites, toggleFavorite } from './favorites'

function memory() {
  const data = new Map<string, string>()
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) }
}

describe('favoritos', () => {
  it('marca, desmarca e lembra entre aberturas do app', () => {
    const storage = memory()
    let favs = toggleFavorite(loadFavorites(storage), 'm_geca2', storage)
    favs = toggleFavorite(favs, 'a_dor1', storage)
    favs = toggleFavorite(favs, 'm_geca2', storage)
    expect([...loadFavorites(storage)]).toEqual(['a_dor1'])
  })

  it('valor estragado ou estranho no aparelho não quebra nem entra', () => {
    expect(loadFavorites({ getItem: () => '{ruim' }).size).toBe(0)
    expect([...loadFavorites({ getItem: () => JSON.stringify(['ok', 42, null, 'x'.repeat(200)]) })]).toEqual(['ok'])
    expect(loadFavorites({ getItem: () => '"texto"' }).size).toBe(0)
  })
})

describe('favoritas primeiro (como no original)', () => {
  it('sobe as favoritas e mantém a ordem dentro de cada grupo', () => {
    const list = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }]
    expect(favoritesFirst(list, new Set(['d', 'b'])).map((p) => p.id)).toEqual(['b', 'd', 'a', 'c'])
  })
})
