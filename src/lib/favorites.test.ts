import { describe, expect, it } from 'vitest'
import { cleanFavorites, favoritesFirst, toggled } from './favorites'

describe('favoritos', () => {
  it('marca e desmarca', () => {
    expect(toggled(toggled(toggled([], 'm_geca2'), 'a_dor1'), 'm_geca2')).toEqual(['a_dor1'])
  })

  it('valor estragado ou estranho no aparelho não quebra nem entra', () => {
    expect(cleanFavorites('{ruim')).toEqual([])
    expect(cleanFavorites(['ok', 42, null, 'x'.repeat(200), 'ok'])).toEqual(['ok'])
  })
})

describe('favoritas primeiro (como no original)', () => {
  it('sobe as favoritas e mantém a ordem dentro de cada grupo', () => {
    const list = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }]
    expect(favoritesFirst(list, new Set(['d', 'b'])).map((p) => p.id)).toEqual(['b', 'd', 'a', 'c'])
  })
})
