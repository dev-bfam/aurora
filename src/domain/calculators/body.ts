import { fixed } from '../numbers'
import { type Input, message, type Result, type Tone } from './result'

// Mesmas contas e faixas do MedDeck (calcSC, calcCl, calcIMC).

type Band = { below: number; label: string; tone?: Tone }

function classify(value: number, bands: readonly Band[], last: Omit<Band, 'below'>) {
  return bands.find((b) => value < b.below) ?? last
}

export function bodySurface({ weightKg, heightCm }: { weightKg: Input; heightCm: Input }): Result {
  if (!weightKg || !heightCm) return message()
  return {
    kind: 'done',
    figures: [{ value: `${fixed(Math.sqrt((weightKg * heightCm) / 3600), 2)} m²` }],
    lines: [{ text: 'Mosteller: √(peso × altura / 3600)' }],
  }
}

const CLEARANCE: readonly Band[] = [
  { below: 15, label: 'DRC G5 — falência', tone: 'alerta' },
  { below: 30, label: 'DRC G4 — grave', tone: 'alerta' },
  { below: 45, label: 'DRC G3b — moderado-grave', tone: 'cuidado' },
  { below: 60, label: 'DRC G3a — moderado', tone: 'cuidado' },
  { below: 90, label: 'Levemente reduzido (G2)' },
]

export type Sex = 'M' | 'F'

export function creatinineClearance(input: { age: Input; weightKg: Input; creatinine: Input; sex: Sex }): Result {
  const { age, weightKg, creatinine, sex } = input
  if (!age || !weightKg || !creatinine) return message()
  const clearance = (((140 - age) * weightKg) / (72 * creatinine)) * (sex === 'F' ? 0.85 : 1)
  const { label, tone } = classify(clearance, CLEARANCE, { label: 'Normal (G1)' })
  return { kind: 'done', figures: [{ value: `${fixed(clearance, 0)} ml/min` }], verdict: { text: label, tone } }
}

const BMI: readonly Band[] = [
  { below: 18.5, label: 'Baixo peso', tone: 'cuidado' },
  { below: 25, label: 'Eutrófico' },
  { below: 30, label: 'Sobrepeso', tone: 'cuidado' },
  { below: 35, label: 'Obesidade I', tone: 'cuidado' },
  { below: 40, label: 'Obesidade II', tone: 'alerta' },
]

export function bodyMassIndex({ weightKg, heightCm }: { weightKg: Input; heightCm: Input }): Result {
  if (!weightKg || !heightCm) return message()
  const shown = fixed(weightKg / (heightCm / 100) ** 2, 1)
  const { label, tone } = classify(Number(shown.replace(',', '.')), BMI, {
    label: 'Obesidade III (mórbida)',
    tone: 'alerta',
  })
  return { kind: 'done', figures: [{ value: `${shown} kg/m²` }], verdict: { text: label, tone } }
}
