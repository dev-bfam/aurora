import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fromBase64, toBase64 } from './github'

const TOKEN = `github_pat_${'A1b2'.repeat(20)}`
const at = (minute: number) => `2026-12-12T10:${String(minute).padStart(2, '0')}:00.000Z`
const item = (id: string, title: string) => ({ id, category: 'DOR', title, kind: 'text' as const, text: 'x' })
const json = (status: number, body: unknown = {}) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

const dose = (mgPerKg: number) => ({ drug: 'Amoxicilina', mgPerKg, mgPerMl: 50, unit: 'ml', frequency: '8/8h', maxMg: 500, notes: '' })
const child = (mgPerKg: number) => ({ id: 'up1', category: 'IVAS', title: 'Amoxicilina', kind: 'pediatric' as const, doses: [dose(mgPerKg)] })
type Log = { collection: string; id: string; changes: unknown[] }

function fileWith(items: Log[], extra: Record<string, unknown> = {}) {
  const edits = { version: 1, items }
  return JSON.stringify({ app: 'aurora', version: 1, exportedAt: at(2), edits, profile: { name: '', crm: '', city: '', header: '' }, favorites: [], saved: { antibiotics: [], extras: [] }, order: [], ...extra })
}

function remoteFile(id: string, title: string, favorites: string[] = []) {
  return fileWith([{ collection: 'minhas', id, changes: [{ at: at(1), action: 'set', value: item(id, title) }] }], { favorites })
}

function fakeGitHub(initial: string | null = null) {
  const sha = (n: number) => String(n).padStart(40, '0')
  let count = 0
  let file = initial === null ? null : { text: initial, sha: sha(count) }
  let beforePut: (() => void) | null = null
  const puts: { sha?: string; text: string }[] = []
  const fetcher = async (url: string | URL | Request, init: RequestInit = {}) => {
    const address = String(url)
    if (address.endsWith('/repos/dev-bfam/aurora-dados')) return json(200, { name: 'aurora-dados', private: true })
    if (init.method !== 'PUT') return file ? json(200, { sha: file.sha, size: file.text.length, encoding: 'base64', content: toBase64(file.text) }) : json(404)
    beforePut?.()
    beforePut = null
    const body = JSON.parse(String(init.body)) as { sha?: string; content: string }
    if (body.sha !== file?.sha) return json(409)
    file = { text: fromBase64(body.content), sha: sha(++count) }
    puts.push({ sha: body.sha, text: file.text })
    return json(200, { content: { sha: file.sha } })
  }
  return {
    fetcher: fetcher as typeof fetch,
    puts,
    file: () => file,
    replace: (text: string) => (file = { text, sha: sha(++count) }),
    onNextPut: (action: () => void) => (beforePut = action),
  }
}

function fakeStorage(initial: Record<string, string> = {}) {
  const map = new Map(Object.entries(initial))
  return { map, getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v), removeItem: (k: string) => void map.delete(k) }
}

async function deviceWith(storage = fakeStorage()) {
  vi.stubGlobal('window', { localStorage: storage, addEventListener() {}, removeEventListener() {} })
  const sync = await import('./sync')
  const edits = await import('./editsStore')
  const favorites = await import('./favorites')
  return { storage, sync, edits, favorites }
}

const parsed = (text: string | undefined) => JSON.parse(text ?? 'null')

describe('sincronização pelo GitHub', () => {
  beforeEach(() => vi.resetModules())

  it('liga só com chave fine-grained; chave clássica e texto estranho são recusados sem falar com o GitHub', async () => {
    const github = fakeGitHub()
    const { sync, storage } = await deviceWith()
    expect(await sync.connect(`ghp_${'a'.repeat(36)}`, 'celular', github.fetcher)).toBe('classica')
    expect(await sync.connect('minha senha', 'celular', github.fetcher)).toBe('formato')
    expect(await sync.connect(TOKEN, '', github.fetcher)).toBe('aparelho-nome')
    expect(storage.map.has('aurora.chave')).toBe(false)
    expect(await sync.connect(TOKEN, 'celular', github.fetcher)).toBeNull()
    expect(storage.map.get('aurora.chave')).toBe(TOKEN)
  })

  it('o primeiro aparelho cria o arquivo com o que tem', async () => {
    const github = fakeGitHub()
    const { sync, edits, favorites } = await deviceWith()
    edits.saveItem('minhas', item('ua', 'Minha receita'))
    favorites.favoritesStore.update(() => ['rx1'])
    expect(await sync.connect(TOKEN, 'celular', github.fetcher)).toBeNull()
    expect(github.puts).toHaveLength(1)
    expect(github.puts[0]?.sha).toBeUndefined()
    const data = parsed(github.file()?.text)
    expect(data.favorites).toEqual(['rx1'])
    expect(data.edits.items.map((l: { id: string }) => l.id)).toEqual(['ua'])
    expect(sync.syncStatus().phase).toBe('ok')
  })

  it('o outro aparelho recebe o que veio e manda o seu, sem perder nada', async () => {
    const github = fakeGitHub(remoteFile('ub', 'Do computador', ['a']))
    const { sync, edits, favorites } = await deviceWith()
    edits.saveItem('minhas', item('ua', 'Do celular'))
    expect(await sync.connect(TOKEN, 'celular', github.fetcher)).toBeNull()
    expect(edits.readEdits()?.items.map((l) => l.id).sort()).toEqual(['ua', 'ub'])
    expect(favorites.favoritesStore.read()).toEqual(['a'])
    expect(parsed(github.file()?.text).edits.items.map((l: { id: string }) => l.id).sort()).toEqual(['ua', 'ub'])
    expect(sync.syncState.read().arrived.map((a) => a.text)).toEqual(['“Do computador”'])
  })

  it('sem mudança dos dois lados, não grava de novo', async () => {
    const github = fakeGitHub(remoteFile('ub', 'Do computador'))
    const { sync } = await deviceWith()
    await sync.connect(TOKEN, 'celular', github.fetcher)
    const writes = github.puts.length
    await sync.syncNow(github.fetcher)
    expect(github.puts).toHaveLength(writes)
  })

  it('favorita desmarcada aqui não volta na sincronização seguinte', async () => {
    const github = fakeGitHub(remoteFile('ub', 'Do computador', ['a', 'b']))
    const { sync, favorites } = await deviceWith()
    await sync.connect(TOKEN, 'celular', github.fetcher)
    favorites.favoritesStore.update(() => ['b'])
    await sync.syncNow(github.fetcher)
    expect(favorites.favoritesStore.read()).toEqual(['b'])
    expect(parsed(github.file()?.text).favorites).toEqual(['b'])
  })

  it('outro aparelho gravou no meio: lê de novo, junta e grava os dois', async () => {
    const github = fakeGitHub(remoteFile('ub', 'Do computador'))
    const { sync, edits } = await deviceWith()
    await sync.connect(TOKEN, 'celular', github.fetcher)
    edits.saveItem('minhas', item('ua', 'Do celular'))
    github.onNextPut(() => github.replace(remoteFile('uc', 'Outro, no meio')))
    await sync.syncNow(github.fetcher)
    expect(parsed(github.file()?.text).edits.items.map((l: { id: string }) => l.id).sort()).toEqual(['ua', 'ub', 'uc'])
    expect(sync.syncStatus().phase).toBe('ok')
  })

  it('arquivo estragado no GitHub nunca é gravado por cima', async () => {
    const github = fakeGitHub('{estragado')
    const { sync } = await deviceWith()
    await sync.connect(TOKEN, 'celular', github.fetcher)
    expect(github.puts).toHaveLength(0)
    expect(github.file()?.text).toBe('{estragado')
    expect(sync.syncStatus()).toMatchObject({ phase: 'erro', problem: 'estragado' })
  })

  it('edições ilegíveis neste aparelho não vão para o GitHub', async () => {
    const github = fakeGitHub(remoteFile('ub', 'Do computador'))
    const { sync } = await deviceWith(fakeStorage({ 'aurora.edicoes': '{ruim' }))
    await sync.connect(TOKEN, 'celular', github.fetcher)
    expect(github.puts).toHaveLength(0)
    expect(sync.syncStatus()).toMatchObject({ phase: 'erro', problem: 'aparelho' })
  })

  it('desligar apaga a chave deste aparelho e mantém as edições', async () => {
    const github = fakeGitHub()
    const { sync, storage, edits } = await deviceWith()
    edits.saveItem('minhas', item('ua', 'Fica'))
    await sync.connect(TOKEN, 'celular', github.fetcher)
    sync.disconnect()
    expect(storage.map.has('aurora.chave')).toBe(false)
    expect(edits.readEdits()?.items).toHaveLength(1)
    expect(sync.syncStatus().phase).toBe('desligada')
  })
})

describe('revisão independente da sincronização', () => {
  beforeEach(() => vi.resetModules())

  it('mudança feita enquanto o envio está no caminho não se perde', async () => {
    const github = fakeGitHub(remoteFile('ub', 'Do computador'))
    const { sync, edits, favorites } = await deviceWith()
    await sync.connect(TOKEN, 'celular', github.fetcher)
    edits.saveItem('minhas', item('ua', 'Do celular'))
    github.onNextPut(() => favorites.favoritesStore.update(() => ['no-meio']))
    await sync.syncNow(github.fetcher)
    await sync.syncNow(github.fetcher)
    expect(favorites.favoritesStore.read()).toEqual(['no-meio'])
    expect(parsed(github.file()?.text).favorites).toEqual(['no-meio'])
  })

  it('dois aparelhos que arrumaram listas diferentes não regravam a cada sincronização', async () => {
    const theirs: [string, string[]][] = [['categorias:minhas', ['DOR', 'IVAS']]]
    const github = fakeGitHub(fileWith([], { order: theirs }))
    const { sync } = await deviceWith(fakeStorage({ 'aurora.ordem': JSON.stringify([['escores', ['wells', 'curb']]]) }))
    await sync.connect(TOKEN, 'celular', github.fetcher)
    const both = parsed(github.file()?.text).order as [string, string[]][]
    github.replace(fileWith([], { order: [...both].reverse() }))
    const writes = github.puts.length
    await sync.syncNow(github.fetcher)
    expect(github.puts).toHaveLength(writes)
  })

  it('desligar no meio da sincronização deixa desligado', async () => {
    const github = fakeGitHub(remoteFile('ub', 'Do computador'))
    const { sync, edits } = await deviceWith()
    await sync.connect(TOKEN, 'celular', github.fetcher)
    edits.saveItem('minhas', item('ua', 'Do celular'))
    github.onNextPut(() => sync.disconnect())
    await sync.syncNow(github.fetcher)
    expect(sync.syncStatus().phase).toBe('desligada')
  })

  it('trocar a chave não esquece a última sincronização: favorita tirada no outro aparelho não volta', async () => {
    const github = fakeGitHub(remoteFile('ub', 'Do computador', ['a', 'b']))
    const { sync, favorites } = await deviceWith()
    await sync.connect(TOKEN, 'celular', github.fetcher)
    sync.disconnect()
    github.replace(remoteFile('ub', 'Do computador', ['a']))
    expect(await sync.connect(TOKEN, 'celular', github.fetcher)).toBeNull()
    expect(favorites.favoritesStore.read()).toEqual(['a'])
  })

  it('o que chega fica avisado até ela dispensar: apagada e dose que mudou muito, com os números', async () => {
    const some = { collection: 'minhas', id: 'ua', changes: [{ at: at(1), action: 'set', value: item('ua', 'Some') }] }
    const github = fakeGitHub(fileWith([{ collection: 'pediatria', id: 'up1', changes: [{ at: at(1), action: 'set', value: child(50) }] }, some]))
    const { sync } = await deviceWith()
    await sync.connect(TOKEN, 'celular', github.fetcher)
    const later = [
      { collection: 'pediatria', id: 'up1', changes: [{ at: at(1), action: 'set', value: child(50) }, { at: at(3), action: 'set', value: child(500) }] },
      { collection: 'minhas', id: 'ua', changes: [{ at: at(1), action: 'set', value: item('ua', 'Some') }, { at: at(4), action: 'delete' }] },
    ]
    github.replace(fileWith(later))
    await sync.syncNow(github.fetcher)
    await sync.syncNow(github.fetcher)
    const arrived = sync.syncState.read().arrived.map((a) => a.text)
    expect(arrived).toContain('“Amoxicilina”: Amoxicilina, mg/kg: era 50, ficou 500. Confira.')
    expect(arrived).toContain('“Some” (apagada)')
    expect(arrived).not.toContain('“Amoxicilina”')
    expect(sync.dismissArrivals()).toBe(true)
    expect(sync.syncState.read().arrived).toEqual([])
  })

  it('o aviso de dose fica mesmo quando o envio falha logo depois de receber', async () => {
    const github = fakeGitHub(fileWith([{ collection: 'pediatria', id: 'up1', changes: [{ at: at(1), action: 'set', value: child(50) }] }]))
    const { sync, edits } = await deviceWith()
    await sync.connect(TOKEN, 'celular', github.fetcher)
    sync.dismissArrivals()
    github.replace(fileWith([{ collection: 'pediatria', id: 'up1', changes: [{ at: at(1), action: 'set', value: child(50) }, { at: at(3), action: 'set', value: child(500) }] }]))
    edits.saveItem('minhas', item('ua', 'Do celular'))
    const failing = (async (url: string, init: RequestInit = {}) => (init.method === 'PUT' ? json(500) : github.fetcher(url, init))) as typeof fetch
    await sync.syncNow(failing)
    expect(sync.syncStatus()).toMatchObject({ phase: 'erro', problem: 'servidor' })
    expect(sync.syncState.read().arrived.map((a) => a.kind)).toEqual(['dose'])
  })

  it('envio que falhou não faz sumir a favorita que ela marcou de novo', async () => {
    const github = fakeGitHub(remoteFile('ub', 'Do computador', ['a', 'b']))
    const { sync, edits, favorites } = await deviceWith()
    await sync.connect(TOKEN, 'celular', github.fetcher)
    github.replace(remoteFile('ub', 'Do computador', ['a']))
    edits.saveItem('minhas', item('ua', 'Do celular'))
    const failing = (async (url: string, init: RequestInit = {}) => (init.method === 'PUT' ? json(500) : github.fetcher(url, init))) as typeof fetch
    await sync.syncNow(failing)
    expect(favorites.favoritesStore.read()).toEqual(['a'])
    favorites.favoritesStore.update(() => ['a', 'b'])
    await sync.syncNow(github.fetcher)
    expect(favorites.favoritesStore.read()).toEqual(['a', 'b'])
    expect(parsed(github.file()?.text).favorites).toEqual(['a', 'b'])
  })

  it('apagada e restaurada antes de ela dispensar: o aviso diz o que vale agora', async () => {
    const set = { at: at(1), action: 'set', value: item('ux', 'Receita X') }
    const github = fakeGitHub(fileWith([{ collection: 'minhas', id: 'ux', changes: [set] }]))
    const { sync } = await deviceWith()
    await sync.connect(TOKEN, 'celular', github.fetcher)
    github.replace(fileWith([{ collection: 'minhas', id: 'ux', changes: [set, { at: at(3), action: 'delete' }] }]))
    await sync.syncNow(github.fetcher)
    github.replace(fileWith([{ collection: 'minhas', id: 'ux', changes: [set, { at: at(3), action: 'delete' }, { ...set, at: at(4) }] }]))
    await sync.syncNow(github.fetcher)
    expect(sync.syncState.read().arrived.map((a) => a.text)).toEqual(['“Receita X”'])
  })

  it('com muitas chegadas, a dose que mudou muito vem primeiro e nada se perde', async () => {
    const github = fakeGitHub(fileWith([{ collection: 'pediatria', id: 'up1', changes: [{ at: at(1), action: 'set', value: child(50) }] }]))
    const { sync } = await deviceWith()
    await sync.connect(TOKEN, 'celular', github.fetcher)
    const many = Array.from({ length: 40 }, (_, n) => ({ collection: 'minhas', id: `um${n}`, changes: [{ at: at(2), action: 'set', value: item(`um${n}`, `Receita ${n}`) }] }))
    github.replace(fileWith([...many, { collection: 'pediatria', id: 'up1', changes: [{ at: at(1), action: 'set', value: child(50) }, { at: at(3), action: 'set', value: child(500) }] }]))
    await sync.syncNow(github.fetcher)
    const arrived = sync.syncState.read().arrived
    expect(arrived[0]?.kind).toBe('dose')
    expect(arrived).toHaveLength(41)
  })

  it('histórico que chegou sem mudar a receita não aparece como novidade', async () => {
    const set = { at: at(2), action: 'set', value: item('ua', 'Igual') }
    const github = fakeGitHub(fileWith([{ collection: 'minhas', id: 'ua', changes: [set] }]))
    const { sync } = await deviceWith()
    await sync.connect(TOKEN, 'celular', github.fetcher)
    sync.dismissArrivals()
    github.replace(fileWith([{ collection: 'minhas', id: 'ua', changes: [{ at: at(1), action: 'set', value: item('ua', 'Antiga') }, set] }]))
    await sync.syncNow(github.fetcher)
    expect(sync.syncState.read().arrived).toEqual([])
  })

  it('três gravações seguidas recusadas param com aviso de conflito', async () => {
    const github = fakeGitHub(remoteFile('ub', 'Do computador'))
    const { sync, edits } = await deviceWith()
    await sync.connect(TOKEN, 'celular', github.fetcher)
    edits.saveItem('minhas', item('ua', 'Do celular'))
    let reads = 0
    const busy = (async (url: string, init: RequestInit = {}) => {
      if (init.method === 'PUT') return json(409)
      reads++
      return github.fetcher(url, init)
    }) as typeof fetch
    await sync.syncNow(busy)
    expect(reads).toBe(3)
    expect(sync.syncStatus()).toMatchObject({ phase: 'erro', problem: 'conflito' })
  })

  it('chave que só lê: avisa na hora de gravar', async () => {
    const github = fakeGitHub()
    const { sync } = await deviceWith()
    const readOnly = (async (url: string, init: RequestInit = {}) => (init.method === 'PUT' ? json(403) : github.fetcher(url, init))) as typeof fetch
    expect(await sync.connect(TOKEN, 'celular', readOnly)).toBeNull()
    expect(sync.syncStatus()).toMatchObject({ phase: 'erro', problem: 'sem-acesso' })
  })

  it('arquivo de uma versão mais nova do app não é gravado por cima', async () => {
    const github = fakeGitHub(JSON.stringify({ ...JSON.parse(remoteFile('ub', 'x')), version: 2 }))
    const { sync } = await deviceWith()
    await sync.connect(TOKEN, 'celular', github.fetcher)
    expect(github.puts).toHaveLength(0)
    expect(sync.syncStatus()).toMatchObject({ phase: 'erro', problem: 'estragado' })
  })

  it('repositório que não é privado: não liga', async () => {
    const { sync, storage } = await deviceWith()
    const open = (async () => json(200, { name: 'aurora-dados', private: false })) as typeof fetch
    expect(await sync.connect(TOKEN, 'celular', open)).toBe('publico')
    expect(storage.map.has('aurora.chave')).toBe(false)
  })

  it('a chave nunca vai para o arquivo sincronizado nem para o estado guardado', async () => {
    const github = fakeGitHub()
    const { sync, storage } = await deviceWith()
    await sync.connect(TOKEN, 'celular', github.fetcher)
    expect(github.file()?.text).not.toContain(TOKEN)
    expect(storage.map.get('aurora.sincronia')).not.toContain(TOKEN)
  })
})
