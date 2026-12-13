import { describe, expect, it } from 'vitest'
import { checkAccess, fromBase64, readRemote, SyncFailure, toBase64, writeRemote } from './github'

const TOKEN = `github_pat_${'A1b2'.repeat(20)}`
const FILE = 'https://api.github.com/repos/dev-bfam/aurora-dados/contents/aurora.json'
const json = (status: number, body: unknown = {}, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...headers } })
const sha = (n: number) => String(n).padStart(40, '0')

function fakeFetch(...answers: (Response | Error)[]) {
  const calls: { url: string; init: RequestInit }[] = []
  const fetcher = async (url: string | URL | Request, init: RequestInit = {}) => {
    calls.push({ url: String(url), init })
    const answer = answers.shift()
    if (!answer || answer instanceof Error) throw answer ?? new Error('sem resposta')
    return answer
  }
  return { fetcher: fetcher as typeof fetch, calls }
}

async function failure(promise: Promise<unknown>): Promise<SyncFailure> {
  try {
    await promise
  } catch (error) {
    if (error instanceof SyncFailure) return error
    throw error
  }
  throw new Error('não falhou')
}

describe('conversa com o GitHub', () => {
  it('texto com acento e símbolo vai e volta igual', () => {
    const text = 'Dipirona 1g — ½ comprimido, ação: febre ≥ 38 °C ✓'
    expect(fromBase64(toBase64(text))).toBe(text)
  })

  it('lê o arquivo com a chave, só no repositório de dados, sem cache do navegador', async () => {
    const { fetcher, calls } = fakeFetch(json(200, { sha: sha(1), size: 10, encoding: 'base64', content: toBase64('{"a":1}') }))
    expect(await readRemote(TOKEN, fetcher)).toEqual({ text: '{"a":1}', sha: sha(1) })
    expect(calls[0]?.url).toBe(FILE)
    expect(new Headers(calls[0]?.init.headers).get('Authorization')).toBe(`Bearer ${TOKEN}`)
    expect(calls[0]?.init.cache).toBe('no-store')
    expect(calls[0]?.init.redirect).toBe('error')
  })

  it('arquivo grande (mais de 1 MB) vem pelo blob, e arquivo grande demais nem é baixado', async () => {
    const big = fakeFetch(json(200, { sha: sha(2), size: 1_500_000, encoding: 'none', content: '' }), json(200, { encoding: 'base64', content: toBase64('grande') }))
    expect(await readRemote(TOKEN, big.fetcher)).toEqual({ text: 'grande', sha: sha(2) })
    expect(big.calls[1]?.url).toBe(`https://api.github.com/repos/dev-bfam/aurora-dados/git/blobs/${sha(2)}`)
    const huge = fakeFetch(json(200, { sha: sha(3), size: 50_000_000, encoding: 'none', content: '' }))
    expect((await failure(readRemote(TOKEN, huge.fetcher))).problem).toBe('grande')
    expect(huge.calls).toHaveLength(1)
  })

  it('sem arquivo ainda: nada a ler', async () => {
    expect(await readRemote(TOKEN, fakeFetch(json(404)).fetcher)).toBeNull()
  })

  it('cada falha vira um motivo, e a chave nunca aparece na mensagem', async () => {
    const cases: [Response | Error, string][] = [
      [json(401), 'chave'],
      [json(403), 'sem-acesso'],
      [json(403, {}, { 'x-ratelimit-remaining': '0' }), 'servidor'],
      [json(429), 'servidor'],
      [json(403, {}, { 'retry-after': '60' }), 'servidor'],
      [json(401, {}, { 'x-ratelimit-remaining': '0' }), 'chave'],
      [json(500), 'servidor'],
      [new TypeError('Failed to fetch'), 'rede'],
    ]
    for (const [answer, problem] of cases) {
      const error = await failure(readRemote(TOKEN, fakeFetch(answer).fetcher))
      expect(error.problem).toBe(problem)
      expect(error.message).not.toContain(TOKEN)
    }
  })

  it('grava com o sha lido, e a mensagem diz o aparelho', async () => {
    const { fetcher, calls } = fakeFetch(json(200, { content: { sha: sha(9) } }))
    await writeRemote(TOKEN, { text: 'dados', sha: sha(1), device: 'celular' }, fetcher)
    expect(calls[0]?.init.method).toBe('PUT')
    expect(JSON.parse(String(calls[0]?.init.body))).toEqual({ message: 'Sincronizado pelo aparelho "celular"', content: toBase64('dados'), sha: sha(1) })
  })

  it('arquivo que passaria do limite nem é enviado: todos os aparelhos deixariam de ler', async () => {
    const { fetcher, calls } = fakeFetch()
    const error = await failure(writeRemote(TOKEN, { text: 'ç'.repeat(1_000_001), sha: null, device: 'pc' }, fetcher))
    expect(error.problem).toBe('grande')
    expect(calls).toHaveLength(0)
  })

  it('arquivo com texto ou identificador que não se lê é recusado', async () => {
    const bad = [
      json(200, { sha: sha(1), size: 10, encoding: 'base64', content: '***' }),
      json(200, { sha: sha(1), size: 10, encoding: 'base64', content: btoa(String.fromCharCode(0xff, 0xfe)) }),
      json(200, { sha: '../../x', size: 10, encoding: 'base64', content: toBase64('{}') }),
    ]
    for (const answer of bad) expect((await failure(readRemote(TOKEN, fakeFetch(answer).fetcher))).problem).toBe('estragado')
  })

  it('outro aparelho gravou no meio: avisa conflito, para juntar de novo', async () => {
    for (const status of [409, 422]) {
      const error = await failure(writeRemote(TOKEN, { text: 'x', sha: null, device: 'pc' }, fakeFetch(json(status)).fetcher))
      expect(error.problem).toBe('conflito')
    }
  })

  it('confere se a chave alcança o repositório de dados', async () => {
    expect(await checkAccess(TOKEN, fakeFetch(json(200, { name: 'aurora-dados', private: true })).fetcher)).toBeNull()
    expect(await checkAccess(TOKEN, fakeFetch(json(200, { name: 'aurora-dados', private: false })).fetcher)).toBe('publico')
    expect(await checkAccess(TOKEN, fakeFetch(json(404)).fetcher)).toBe('sem-acesso')
    expect(await checkAccess(TOKEN, fakeFetch(json(401)).fetcher)).toBe('chave')
  })
})
