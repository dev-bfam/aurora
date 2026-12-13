import { describe, expect, it } from 'vitest'
import { orderOf } from './order'
import { EMPTY_PROFILE } from './profile'
import { mergeShared, type Shared } from './syncMerge'

const shared = (patch: Partial<Shared> = {}): Shared => ({ favorites: [], saved: { antibiotics: [], extras: [] }, order: [], profile: EMPTY_PROFILE, ...patch })

describe('juntar com o que está no GitHub', () => {
  it('favorita desmarcada aqui não volta, e a marcada no outro aparelho chega', () => {
    const base = shared({ favorites: ['a', 'b'] })
    const merged = mergeShared(base, shared({ favorites: ['b'] }), shared({ favorites: ['a', 'b', 'c'] }))
    expect(merged.favorites).toEqual(['b', 'c'])
  })

  it('item salvo removido lá some aqui, e o salvo aqui vai junto', () => {
    const base = shared({ saved: { antibiotics: ['x', 'y'], extras: [] } })
    const local = shared({ saved: { antibiotics: ['x', 'y', 'z'], extras: [] } })
    const remote = shared({ saved: { antibiotics: ['y'], extras: ['e'] } })
    expect(mergeShared(base, local, remote).saved).toEqual({ antibiotics: ['y', 'z'], extras: ['e'] })
  })

  it('ordem mudada aqui vale; a que aqui não mudou segue a de lá; e voltar à original também viaja', () => {
    const base = shared({ order: [['escores', ['a', 'b']], ['categorias:minhas', ['X', 'Y']]] })
    const local = shared({ order: [['escores', ['b', 'a']], ['categorias:minhas', ['X', 'Y']]] })
    const remote = shared({ order: [['escores', ['a', 'b']], ['categorias:minhas', ['Y', 'X']], ['modelos:exames', ['m']]] })
    const merged = mergeShared(base, local, remote).order
    expect(orderOf(merged, 'escores')).toEqual(['b', 'a'])
    expect(orderOf(merged, 'categorias:minhas')).toEqual(['Y', 'X'])
    expect(orderOf(merged, 'modelos:exames')).toEqual(['m'])
    const reset = mergeShared(base, shared({ order: [['categorias:minhas', ['X', 'Y']]] }), base).order
    expect(orderOf(reset, 'escores')).toEqual([])
  })

  it('perfil mudado aqui vale; sem mudança aqui, vem o de lá', () => {
    const base = shared({ profile: { ...EMPTY_PROFILE, name: 'Dra. A' } })
    const remote = shared({ profile: { ...EMPTY_PROFILE, name: 'Dra. B' } })
    expect(mergeShared(base, base, remote).profile.name).toBe('Dra. B')
    expect(mergeShared(base, shared({ profile: { ...EMPTY_PROFILE, name: 'Dra. C' } }), remote).profile.name).toBe('Dra. C')
  })

  it('primeira vez neste aparelho: soma os dois lados e não apaga nada', () => {
    const local = shared({ favorites: ['a'], saved: { antibiotics: ['x'], extras: [] } })
    const remote = shared({ favorites: ['b'], profile: { ...EMPTY_PROFILE, name: 'Dra. B' } })
    const merged = mergeShared(null, local, remote)
    expect(merged.favorites).toEqual(['b', 'a'])
    expect(merged.saved.antibiotics).toEqual(['x'])
    expect(merged.profile.name).toBe('Dra. B')
    expect(mergeShared(null, shared({ profile: { ...EMPTY_PROFILE, name: 'Dra. A' } }), remote).profile.name).toBe('Dra. A')
  })
})
