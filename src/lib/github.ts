import { BACKUP_MAX_BYTES } from './backup'

const REPO = 'https://api.github.com/repos/dev-bfam/aurora-dados'
const FILE = `${REPO}/contents/aurora.json`

const SHA = /^[0-9a-f]{40,64}$/

export type SyncProblem = 'chave' | 'sem-acesso' | 'publico' | 'rede' | 'servidor' | 'estragado' | 'grande' | 'conflito' | 'aparelho'

export class SyncFailure extends Error {
  readonly problem: SyncProblem

  constructor(problem: SyncProblem) {
    super(`A sincronização parou: ${problem}.`)
    this.problem = problem
  }
}

export function toBase64(text: string): string {
  let binary = ''
  for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte)
  return btoa(binary)
}

export function fromBase64(base64: string): string {
  const binary = atob(base64.replace(/\s/g, ''))
  return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)))
}

function problemOf({ status, headers }: Response): SyncProblem {
  if (status === 401) return 'chave'
  if (status === 429 || headers.has('retry-after') || headers.get('x-ratelimit-remaining') === '0') return 'servidor'
  if (status === 403 || status === 404) return 'sem-acesso'
  if (status === 409 || status === 422) return 'conflito'
  return 'servidor'
}

// A chave vai só no cabeçalho e só para api.github.com; nunca em mensagem de erro nem em log.
async function call(token: string, url: string, fetcher: typeof fetch, init: RequestInit = {}): Promise<Response> {
  const headers = { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'X-GitHub-Api-Version': '2022-11-28' }
  try {
    return await fetcher(url, { ...init, cache: 'no-store', redirect: 'error', headers: init.body ? { ...headers, 'Content-Type': 'application/json' } : headers })
  } catch (error) {
    console.error('Sem conexão com o GitHub.', error)
    throw new SyncFailure('rede')
  }
}

async function answer(response: Response): Promise<Record<string, unknown>> {
  if (!response.ok) throw new SyncFailure(problemOf(response))
  try {
    const body: unknown = await response.json()
    if (typeof body === 'object' && body !== null) return body as Record<string, unknown>
  } catch (error) {
    console.error('Resposta do GitHub ilegível.', error)
  }
  throw new SyncFailure('servidor')
}

function decoded(content: unknown): string {
  try {
    if (typeof content === 'string') return fromBase64(content)
  } catch (error) {
    console.error('Arquivo de dados do GitHub ilegível.', error)
  }
  throw new SyncFailure('estragado')
}

export async function checkAccess(token: string, fetcher: typeof fetch = fetch): Promise<SyncProblem | null> {
  try {
    const repo = await answer(await call(token, REPO, fetcher))
    return repo.private === true ? null : 'publico'
  } catch (error) {
    if (error instanceof SyncFailure) return error.problem
    throw error
  }
}

export async function readRemote(token: string, fetcher: typeof fetch = fetch): Promise<{ text: string; sha: string } | null> {
  const response = await call(token, FILE, fetcher)
  if (response.status === 404) return null
  const file = await answer(response)
  if (typeof file.sha !== 'string' || !SHA.test(file.sha) || typeof file.size !== 'number') throw new SyncFailure('estragado')
  if (file.size > BACKUP_MAX_BYTES) throw new SyncFailure('grande')
  if (file.content) return { text: decoded(file.content), sha: file.sha }
  const blob = await answer(await call(token, `${REPO}/git/blobs/${encodeURIComponent(file.sha)}`, fetcher))
  return { text: decoded(blob.content), sha: file.sha }
}

type Write = { text: string; sha: string | null; device: string }

export async function writeRemote(token: string, { text, sha, device }: Write, fetcher: typeof fetch = fetch): Promise<void> {
  if (new TextEncoder().encode(text).length > BACKUP_MAX_BYTES) throw new SyncFailure('grande')
  const body = { message: `Sincronizado pelo aparelho "${device}"`, content: toBase64(text), ...(sha ? { sha } : {}) }
  const response = await call(token, FILE, fetcher, { method: 'PUT', body: JSON.stringify(body) })
  if (!response.ok) throw new SyncFailure(problemOf(response))
}
