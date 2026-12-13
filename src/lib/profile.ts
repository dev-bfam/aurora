// Dados da médica para o cabeçalho e a assinatura do que for impresso. Vão também para a
// sincronização (D28): nunca guardar aqui dado de paciente (D18).

import { storedValue } from './storedValue'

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

export const profileStore = storedValue(KEY, cleanProfile)

export function loadProfile(): Profile {
  return profileStore.read()
}

export function saveProfile(profile: Profile): boolean {
  return profileStore.update(() => profile)
}
