import type { Item, PediatricDose } from '../data/types'
import { plain } from './numbers'
import { formatDose, pediatricDose } from './pediatricDose'

// Os três formatos abaixo são os mesmos do MedDeck, porque a usuária já cola esses
// textos no sistema do hospital. Mudar o formato muda o que ela cola.

export function emergencyText(items: readonly Item[]): string {
  return items.map((r, i) => `${i + 1}) ${r.drug}${r.directions ? ' — ' + r.directions : ''}`).join('\n')
}

export function homeText(items: readonly Item[]): string {
  return items.map((r, i) => `${i + 1}) ${r.drug}\n${r.directions}`).join('\n\n')
}

export function pediatricText(title: string, doses: readonly PediatricDose[], weightKg: number | null): string {
  const lines = doses.map((d) => {
    const result = weightKg ? pediatricDose(d, weightKg) : null
    return d.notes + (result && weightKg ? `\n→ ${plain(weightKg)}kg: ${formatDose(result)} por dose (${d.frequency})` : '') + '\n'
  })
  return title + '\n' + lines.join('')
}
