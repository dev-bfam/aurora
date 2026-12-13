// Dados da médica para o cabeçalho e a assinatura do que for impresso. Ficam só neste
// aparelho. Nunca guardar aqui dado de paciente (D18).

import { type Reader, readItem, type Writer, writeItem } from './storage'

export type Profile = { name: string; crm: string; city: string; header: string }

export const EMPTY_PROFILE: Profile = { name: '', crm: '', city: '', header: '' }

const KEY = 'aurora.perfil'
const MAX_LENGTH = 160

function text(value: unknown): string {
  return typeof value === 'string' ? value.slice(0, MAX_LENGTH) : ''
}

export function cleanProfile(value: unknown): Profile {
  if (typeof value !== 'object' || value === null) return EMPTY_PROFILE
  const data = value as Record<string, unknown>
  return { name: text(data.name), crm: text(data.crm), city: text(data.city), header: text(data.header) }
}

export function loadProfile(storage?: Reader): Profile {
  const raw = readItem(KEY, storage)
  if (!raw) return EMPTY_PROFILE
  try {
    return cleanProfile(JSON.parse(raw))
  } catch (error) {
    console.error('Perfil do médico ilegível; usando o perfil vazio.', error)
    return EMPTY_PROFILE
  }
}

export function saveProfile(profile: Profile, storage?: Writer): void {
  writeItem(KEY, JSON.stringify(profile), storage)
}
