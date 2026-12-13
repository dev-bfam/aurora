import { describe, expect, it } from 'vitest'
import { hitText, MEDICINE_INDEX, type MedicineHit, searchMedicines, WEB_SOURCES } from './medicineSearch'

const hit = (name: string, directions = '', context = ''): MedicineHit => ({ name, directions, context, source: 'PS/EV' })

describe('busca de remédio (buscarMed do original)', () => {
  it('pede ao menos 2 letras', () => {
    expect(searchMedicines('d')).toEqual([])
  })

  it('acha nas receitas do app, ignorando acento e caixa', () => {
    const hits = searchMedicines('CEFTRIAXONA')
    expect(hits[0]?.name.toLowerCase()).toContain('ceftriaxona')
    expect(hits.every((h) => hitText(h).concat(h.context).toLowerCase().includes('ceftriaxona'))).toBe(true)
    expect(searchMedicines('ácido').length).toBe(searchMedicines('acido').length)
  })

  it('todas as palavras precisam aparecer, e quem tem a primeira no nome vem antes', () => {
    const index = [hit('Soro', 'com dipirona 1g'), hit('Dipirona 1g EV', ''), hit('Outro', 'nada')]
    expect(searchMedicines('dipirona 1g', index).map((h) => h.name)).toEqual(['Dipirona 1g EV', 'Soro'])
  })

  it('o texto copiado junta nome e posologia como no original', () => {
    expect(hitText(hit('Dipirona 1g', '6/6h'))).toBe('Dipirona 1g — 6/6h')
    expect(hitText(hit('Dipirona 1g'))).toBe('Dipirona 1g')
  })

  it('o termo vai codificado no endereço de cada fonte', () => {
    expect(WEB_SOURCES.map((s) => s.label)).toEqual(['Whitebook', 'WeMeds', 'Bulário Anvisa', 'Medscape', 'Google'])
    expect(WEB_SOURCES[0]?.url('ácido & cia')).toBe('https://whitebook.pebmed.com.br/busca?termo=%C3%A1cido%20%26%20cia')
  })
})

describe('o que a busca cobre (indexarMeds do original)', () => {
  it('adulto, pediatria e só as Minhas escritas em texto: 279 itens', () => {
    expect(MEDICINE_INDEX).toHaveLength(279)
    expect(searchMedicines('crise hipertensiva').filter((h) => h.source === 'Minhas')).toEqual([])
  })
})
