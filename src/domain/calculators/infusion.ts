import { fixed } from '../numbers'
import { type Input, message, type Result } from './result'

// As contas deste arquivo repetem as do MedDeck (calcGotej, calcNor, calcDob, calcFen,
// calcMid, calcParkland, calcTransf), inclusive as casas decimais. Os testes ao lado
// fixam cada resultado; mudar uma conta aqui muda a dose que a usuária programa na bomba.

export type WeightDose = { weightKg: Input; dose: Input }

export function drip({ volumeMl, hours }: { volumeMl: Input; hours: Input }): Result {
  if (!volumeMl || !hours) return message()
  const perHour = fixed(volumeMl / hours, 0)
  return {
    kind: 'done',
    figures: [
      { value: fixed(volumeMl / (hours * 3), 0), label: 'gotas/min' },
      { value: perHour, label: 'microgotas/min' },
    ],
    lines: [{ text: `Vazão: ${perHour} ml/h` }],
  }
}

type PerMinute = { mcgPerMl: number; rateDigits: number; doseDigits: number; dilution: string }

function perMinute(spec: PerMinute, { weightKg, dose }: WeightDose): Result {
  if (!weightKg || !dose) return message()
  const mcgPerMin = weightKg * dose
  return {
    kind: 'done',
    figures: [{ value: `${fixed((mcgPerMin * 60) / spec.mcgPerMl, spec.rateDigits)} ml/h`, label: 'em BIC' }],
    lines: [{ text: `${fixed(mcgPerMin, spec.doseDigits)} mcg/min • ${spec.dilution}` }],
  }
}

export const noradrenaline = (input: WeightDose) =>
  perMinute({ mcgPerMl: 64, rateDigits: 1, doseDigits: 1, dilution: 'Diluição 4 amp em 250ml' }, input)

export const dobutamine = (input: WeightDose) =>
  perMinute({ mcgPerMl: 1000, rateDigits: 1, doseDigits: 0, dilution: 'Diluição 1 amp em 250ml' }, input)

export const midazolam = (input: WeightDose) =>
  perMinute({ mcgPerMl: 1500, rateDigits: 2, doseDigits: 0, dilution: 'Diluição 5 amp em 50ml' }, input)

export function fentanyl({ weightKg, dose }: WeightDose): Result {
  if (!weightKg || !dose) return message()
  const mcgPerHour = weightKg * dose
  return {
    kind: 'done',
    figures: [
      { value: `${fixed(mcgPerHour / 5, 1)} ml/h`, label: 'diluído (5 mcg/ml)' },
      { value: `${fixed(mcgPerHour / 50, 2)} ml/h`, label: 'puro (50 mcg/ml)' },
    ],
    lines: [{ text: `${fixed(mcgPerHour, 0)} mcg/h` }],
  }
}

export function parkland({ weightKg, burnedPercent }: { weightKg: Input; burnedPercent: Input }): Result {
  if (!weightKg || !burnedPercent) return message()
  const total = 4 * weightKg * burnedPercent
  const half = total / 2
  return {
    kind: 'done',
    figures: [{ value: `${fixed(total, 0)} ml`, label: 'Ringer lactato em 24h' }],
    lines: [
      { text: `1ª 8h: ${fixed(half, 0)} ml (${fixed(half / 8, 0)} ml/h)` },
      { text: `Próximas 16h: ${fixed(half, 0)} ml (${fixed(half / 16, 0)} ml/h)` },
      { text: `Meta diurese: ${fixed(weightKg * 0.5, 0)}-${fixed(weightKg, 0)} ml/h` },
    ],
  }
}

export function transfusion({ hb, target }: { hb: Input; target: Input }): Result {
  if (!hb || !target) return message()
  if (target <= hb) return message('Hb atual já ≥ alvo')
  // 8,3 − 7,3 dá 1,0000000000000009 no computador, e arredondar isso para cima pediria
  // 2 CH. Cortar o ruído na 6ª casa antes do teto resolve sem mudar diferença real.
  const units = Math.ceil(Number((target - hb).toFixed(6)))
  return {
    kind: 'done',
    figures: [{ value: String(units), label: units > 1 ? 'concentrados de hemácias' : 'concentrado de hemácias' }],
    lines: [
      { text: 'Transfundir 1 CH a cada 2-4h (mais rápido se instável)' },
      { text: 'Reavaliar Hb 30 min após cada CH' },
      { text: 'Meta Hb ≥7 (geral), ≥8 (cardiopata, SCA)' },
    ],
  }
}
