import { beforeEach, describe, expect, it, vi } from 'vitest'

const KEY = 'aurora.edicoes'
const item = (id: string) => ({ id, category: 'DOR', title: id, kind: 'text' as const, text: 'x' })

function fakeStorage(initial: Record<string, string> = {}) {
  const map = new Map(Object.entries(initial))
  return { map, getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v) }
}

async function storeOn(storage: ReturnType<typeof fakeStorage>) {
  vi.stubGlobal('window', { localStorage: storage, addEventListener() {}, removeEventListener() {} })
  return import('./editsStore')
}

describe('edições guardadas no aparelho', () => {
  beforeEach(() => vi.resetModules())

  it('salvar numa janela não apaga o que outra janela salvou antes', async () => {
    const storage = fakeStorage()
    const store = await storeOn(storage)
    expect(store.saveItem('minhas', item('ua'))).toBe(true)
    const other = JSON.parse(storage.getItem(KEY)!)
    other.items.push({ collection: 'minhas', id: 'ub', changes: [{ at: '2026-12-12T10:00:00.000Z', action: 'set', value: item('ub') }] })
    storage.setItem(KEY, JSON.stringify(other))
    expect(store.saveItem('minhas', item('uc'))).toBe(true)
    expect(JSON.parse(storage.getItem(KEY)!).items.map((l: { id: string }) => l.id)).toEqual(['ua', 'ub', 'uc'])
  })

  it('registro que não se lê (estragado ou de versão mais nova) nunca é sobrescrito', async () => {
    for (const raw of ['{estragado', JSON.stringify({ version: 2, items: [] })]) {
      vi.resetModules()
      const storage = fakeStorage({ [KEY]: raw })
      const store = await storeOn(storage)
      expect(store.saveItem('minhas', item('ua'))).toBe(false)
      expect(storage.getItem(KEY)).toBe(raw)
    }
  })
})
