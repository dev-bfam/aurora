import { beforeEach, describe, expect, it, vi } from 'vitest'

const KEY = 'aurora.teste'
const clean = (value: unknown) => (Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [])

function fakeStorage(initial: Record<string, string> = {}, failing = false) {
  const map = new Map(Object.entries(initial))
  return {
    map,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if (failing) throw new Error('cheio')
      map.set(k, v)
    },
  }
}

let onStorage: (event: { key: string | null }) => void = () => {}

async function valueOn(storage: ReturnType<typeof fakeStorage>) {
  vi.stubGlobal('window', { localStorage: storage, addEventListener: (_: string, handler: typeof onStorage) => (onStorage = handler) })
  const { storedValue } = await import('./storedValue')
  return storedValue(KEY, clean)
}

describe('valor pequeno guardado no aparelho', () => {
  beforeEach(() => vi.resetModules())

  it('gravar parte do que está guardado agora, para não apagar o que outra janela salvou', async () => {
    const storage = fakeStorage()
    const value = await valueOn(storage)
    expect(value.update((list) => [...list, 'a'])).toBe(true)
    storage.setItem(KEY, JSON.stringify(['a', 'b']))
    expect(value.update((list) => [...list, 'c'])).toBe(true)
    expect(JSON.parse(storage.getItem(KEY)!)).toEqual(['a', 'b', 'c'])
    expect(value.read()).toEqual(['a', 'b', 'c'])
  })

  it('valor estragado ou estranho começa do limpo, e o que entra passa pela mesma limpeza', async () => {
    const value = await valueOn(fakeStorage({ [KEY]: '{ruim' }))
    expect(value.read()).toEqual([])
    vi.resetModules()
    const other = await valueOn(fakeStorage({ [KEY]: JSON.stringify(['ok', 7, null]) }))
    expect(other.read()).toEqual(['ok'])
    other.update((list) => [...list, 9 as unknown as string])
    expect(other.read()).toEqual(['ok'])
  })

  it('mostra o que outra janela gravou, e devolve o mesmo valor enquanto nada muda', async () => {
    const storage = fakeStorage({ [KEY]: JSON.stringify(['a']) })
    const value = await valueOn(storage)
    const first = value.read()
    expect(value.read()).toBe(first)
    storage.setItem(KEY, JSON.stringify(['a', 'b']))
    onStorage({ key: 'outra.chave' })
    expect(value.read()).toBe(first)
    onStorage({ key: KEY })
    expect(value.read()).toEqual(['a', 'b'])
  })

  it('quando o navegador recusa gravar, avisa e não finge que guardou', async () => {
    const value = await valueOn(fakeStorage({}, true))
    expect(value.update(() => ['a'])).toBe(false)
    expect(value.read()).toEqual([])
  })
})
