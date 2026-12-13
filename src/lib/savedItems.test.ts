import { describe, expect, it, vi } from 'vitest'
import { addSaved, cleanSaved, MAX_SAVED, mergeSaved } from './savedItems'

const empty = cleanSaved(null)

describe('itens salvos da prescrição hospitalar', () => {
  it('salva o item escrito, sem espaço sobrando, e recusa vazio e repetido', () => {
    const first = addSaved(empty, 'antibiotics', '  Ceftriaxona 1g EV 12/12h ')
    expect(first).toEqual({ result: 'salvo', items: { antibiotics: ['Ceftriaxona 1g EV 12/12h'], extras: [] } })
    expect(addSaved(first.items, 'antibiotics', 'Ceftriaxona 1g EV 12/12h').result).toBe('repetido')
    expect(addSaved(first.items, 'extras', '   ').result).toBe('vazio')
    expect(addSaved(first.items, 'extras', 'x'.repeat(301)).result).toBe('longo')
  })

  it('para no limite de cada lista', () => {
    const full = cleanSaved({ antibiotics: Array.from({ length: MAX_SAVED }, (_, i) => `ATB ${i}`) })
    expect(addSaved(full, 'antibiotics', 'mais um').result).toBe('cheio')
    expect(addSaved(full, 'extras', 'outro').result).toBe('salvo')
  })

  it('o que vem do aparelho ou do arquivo entra limpo', () => {
    expect(cleanSaved({ antibiotics: ['ok', 5, ' ok ', '', 'x'.repeat(400)], extras: 'texto', outro: ['y'] })).toEqual({ antibiotics: ['ok'], extras: [] })
    expect(cleanSaved('{ruim')).toEqual(empty)
  })

  it('juntar a cópia de outro aparelho soma os dois, sem repetir', () => {
    const here = cleanSaved({ antibiotics: ['A', 'B'] })
    const there = cleanSaved({ antibiotics: ['B', 'C'], extras: ['D'] })
    expect(mergeSaved(here, there)).toEqual({ antibiotics: ['A', 'B', 'C'], extras: ['D'] })
  })
})

describe('salvar e remover no aparelho', () => {
  it('quando o navegador recusa gravar, diz que falhou e não muda a lista', async () => {
    vi.resetModules()
    const map = new Map<string, string>()
    const refusing = { getItem: (k: string) => map.get(k) ?? null, setItem: () => { throw new Error('cheio') } }
    vi.stubGlobal('window', { localStorage: refusing, addEventListener() {} })
    const saved = await import('./savedItems')
    expect(saved.saveForLater('antibiotics', 'Ceftriaxona 1g EV 12/12h')).toBe('falhou')
    expect(saved.forgetSaved('antibiotics', 'Ceftriaxona 1g EV 12/12h')).toBe(false)
    expect(saved.savedItems.read()).toEqual({ antibiotics: [], extras: [] })
    vi.unstubAllGlobals()
  })
})
