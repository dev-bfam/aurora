import type { PediatricDose } from '../data/types'

export type DoseResult = { amount: number; unit: 'gotas' | 'ml' | 'mg' }

const DROPS_PER_ML = 20

// Mesma regra do MedDeck (calcPedDose): dose por kg, limitada à dose máxima quando há
// uma; gotas contadas a 20 por ml. Mudar esta conta muda dose de criança: só com a
// usuária, e com os testes de pediatricDose.test.ts atualizados junto.
export function pediatricDose(dose: PediatricDose, weightKg: number): DoseResult | null {
  if (!(weightKg > 0) || !dose.mgPerKg) return null
  const byWeight = weightKg * dose.mgPerKg
  const mg = dose.maxMg && byWeight > dose.maxMg ? dose.maxMg : byWeight
  if (dose.unit === 'gt' && dose.mgPerMl) return { amount: Math.round((mg * DROPS_PER_ML) / dose.mgPerMl), unit: 'gotas' }
  if (dose.unit === 'ml' && dose.mgPerMl) return { amount: Number((mg / dose.mgPerMl).toFixed(1)), unit: 'ml' }
  if (dose.unit === 'mg') return { amount: Number(mg.toFixed(0)), unit: 'mg' }
  return null
}

export function formatDose(result: DoseResult): string {
  const digits = result.unit === 'ml' ? 1 : 0
  const amount = result.amount.toLocaleString('pt-BR', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    useGrouping: false,
  })
  return `${amount} ${result.unit}`
}

export function parseWeight(input: string): number | null {
  const text = input.trim()
  if (!/^\d+([.,]\d+)?$/.test(text)) return null
  const value = Number(text.replace(',', '.'))
  return value > 0 && value <= 200 ? value : null
}
