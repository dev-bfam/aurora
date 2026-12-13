import { beforeEach, describe, expect, it, vi } from 'vitest'
import { EMPTY_PROFILE } from './profile'

const data = {
  edits: { version: 1 as const, items: [] },
  profile: EMPTY_PROFILE,
  favorites: ['rx1'],
  saved: { antibiotics: ['Ceftriaxona 1g EV 12/12h'], extras: [] },
  order: [['escores', ['gcs']] as const],
}

function storageRefusing(refused: string) {
  const map = new Map<string, string>()
  return {
    map,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if (k === refused) throw new Error('cheio')
      map.set(k, v)
    },
  }
}

async function applyOn(storage: ReturnType<typeof storageRefusing>) {
  vi.stubGlobal('window', { localStorage: storage, addEventListener() {}, removeEventListener() {} })
  const { applyBackup } = await import('./applyBackup')
  return applyBackup(data)
}

describe('importar a cópia', () => {
  beforeEach(() => vi.resetModules())

  it('diz o que não deu para guardar, em vez de dizer que importou tudo', async () => {
    expect(await applyOn(storageRefusing('aurora.salvos'))).toEqual({ edits: true, missed: ['os itens salvos'] })
  })

  it('guarda favoritas, salvos e ordem quando o aparelho aceita', async () => {
    const storage = storageRefusing('nenhuma')
    expect(await applyOn(storage)).toEqual({ edits: true, missed: [] })
    expect(JSON.parse(storage.map.get('aurora.salvos')!).antibiotics).toEqual(['Ceftriaxona 1g EV 12/12h'])
    expect(JSON.parse(storage.map.get('aurora.ordem')!)).toEqual([['escores', ['gcs']]])
  })
})
