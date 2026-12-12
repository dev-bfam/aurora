import type { Tone } from '../domain/calculators/result'

const TONE: Record<Tone, string> = { cuidado: 'text-cuidado', alerta: 'text-alerta' }

export function toneClass(tone?: Tone): string {
  return tone ? TONE[tone] : ''
}
