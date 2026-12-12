import { describe, expect, it } from 'vitest'
import { CATALOG, filterPrescriptions } from './catalog'

const all = Object.values(CATALOG).flat()

describe('conteúdo migrado do MedDeck', () => {
  it('tem as mesmas quantidades do original', () => {
    expect(CATALOG.minhas).toHaveLength(83)
    expect(CATALOG.adulto).toHaveLength(41)
    expect(CATALOG.pediatria).toHaveLength(47)
  })

  it('não repete identificador entre as três listas', () => {
    expect(new Set(all.map((p) => p.id)).size).toBe(all.length)
  })

  it('toda receita tem título, categoria e algum conteúdo', () => {
    for (const p of all) {
      expect(p.title.trim(), p.id).not.toBe('')
      expect(p.category.trim(), p.id).not.toBe('')
      if (p.kind === 'structured') expect(p.emergency.length + p.home.length, p.id).toBeGreaterThan(0)
      if (p.kind === 'text') expect(p.text.trim(), p.id).not.toBe('')
      if (p.kind === 'pediatric') expect(p.doses.length, p.id).toBeGreaterThan(0)
    }
  })

  it('toda dose de pediatria tem números válidos', () => {
    for (const p of CATALOG.pediatria) {
      if (p.kind !== 'pediatric') throw new Error(`${p.id} deveria ser pediatria`)
      for (const d of p.doses) {
        for (const n of [d.mgPerKg, d.mgPerMl, d.maxMg]) expect(Number.isFinite(n), p.id).toBe(true)
      }
    }
  })
})

describe('filterPrescriptions', () => {
  it('ignora acento e maiúscula', () => {
    const titles = filterPrescriptions(CATALOG.adulto, { query: 'CEFALÉIA', category: '' }).map((p) => p.title)
    expect(titles).toContain('Cefaleia / Enxaqueca')
  })

  it('exige todas as palavras digitadas', () => {
    const both = filterPrescriptions(CATALOG.adulto, { query: 'dipirona sumatriptano', category: '' })
    const onlyFirst = filterPrescriptions(CATALOG.adulto, { query: 'dipirona', category: '' })
    expect(both.map((p) => p.id)).toContain('rx1')
    expect(both.length).toBeLessThan(onlyFirst.length)
  })

  it('procura também dentro dos remédios', () => {
    expect(filterPrescriptions(CATALOG.adulto, { query: 'amplictil', category: '' }).map((p) => p.id)).toContain('rx1')
  })

  it('filtra por categoria', () => {
    const found = filterPrescriptions(CATALOG.adulto, { query: '', category: 'Pele' })
    expect(found.length).toBe(4)
    expect(found.every((p) => p.category === 'Pele')).toBe(true)
  })
})
