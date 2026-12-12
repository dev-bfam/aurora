import { fixed, plain } from '../numbers'
import { type Input, type Line, message, type Result } from './result'

// Mesmas contas e faixas do MedDeck (calcDAL, calcNa, calcAG, calcCa). As duas recusas
// da correção de sódio são do Aurora: no original essas entradas davam volume negativo.

export function freeWaterDeficit({ weightKg, sodium }: { weightKg: Input; sodium: Input }): Result {
  if (!weightKg || !sodium) return message()
  if (sodium <= 140) return message('Na ≤140, sem déficit. Verifique se é hipernatremia.')
  const liters = 0.6 * weightKg * (sodium / 140 - 1)
  return {
    kind: 'done',
    figures: [{ value: `${fixed(liters, 2)} L`, label: 'de déficit total' }],
    lines: [
      { text: `Repor metade em 24h: ${fixed((liters / 2) * 1000, 0)} ml` },
      { text: 'Reduzir Na máx 10-12 mEq/L/dia. SG5% ou NaCl 0,45%' },
    ],
  }
}

export type SodiumInput = { weightKg: Input; current: Input; target: Input; solutionMeqL: number }

export function sodiumCorrection({ weightKg, current, target, solutionMeqL }: SodiumInput): Result {
  if (!weightKg || !current || !target) return message()
  if (target <= current) return message('O Na alvo precisa ser maior que o atual: esta conta é para hiponatremia.')
  if (solutionMeqL <= current) return message('Esta solução tem menos sódio que o paciente e não corrige a hiponatremia.')
  const changePerLiter = (solutionMeqL - current) / (weightKg * 0.6 + 1)
  const volumeMl = ((target - current) / changePerLiter) * 1000
  const rise = target - current
  return {
    kind: 'done',
    figures: [{ value: `${fixed(volumeMl, 0)} ml`, label: `da solução para chegar a ${plain(target)} mEq/L` }],
    lines: [
      { text: `Variação: ${fixed(rise, 0)} mEq/L (máx 8-10 em 24h!)`, tone: rise > 10 ? 'alerta' : rise > 8 ? 'cuidado' : undefined },
      { text: `Velocidade segura: ${fixed(volumeMl / 24, 0)} ml/h por 24h` },
    ],
  }
}

export function anionGapVerdict(gap: number): Line {
  if (gap < 8) return { text: 'AG baixo (hipoalbuminemia, intox brometo)', tone: 'cuidado' }
  if (gap <= 12) return { text: 'AG normal' }
  if (gap <= 20) return { text: 'AG elevado — acidose MUDPILES', tone: 'cuidado' }
  return { text: 'AG muito elevado — acidose grave', tone: 'alerta' }
}

export function anionGap({ sodium, chloride, bicarbonate }: { sodium: Input; chloride: Input; bicarbonate: Input }): Result {
  if (!sodium || !chloride || !bicarbonate) return message()
  const gap = sodium - (chloride + bicarbonate)
  return {
    kind: 'done',
    figures: [{ value: `${fixed(gap, 1)} mEq/L` }],
    verdict: anionGapVerdict(gap),
    note: 'MUDPILES: Metanol, Uremia, DKA, Paraldeído, Isoniazida/Ferro, Ácido láctico, Etilenoglicol, Salicilato',
  }
}

export function calciumCorrection({ calcium, albumin }: { calcium: Input; albumin: Input }): Result {
  if (!calcium || !albumin) return message()
  const corrected = calcium + 0.8 * (4 - albumin)
  const verdict: Line =
    corrected < 8.5
      ? { text: 'Hipocalcemia', tone: 'cuidado' }
      : corrected > 10.5
        ? { text: 'Hipercalcemia', tone: 'cuidado' }
        : { text: 'Ca corrigido normal' }
  return { kind: 'done', figures: [{ value: `${fixed(corrected, 2)} mg/dL` }], verdict }
}
