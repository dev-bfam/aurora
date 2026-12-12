// Regra do MedDeck (calcDoseMinhas) para refazer as doses das Minhas pelo peso. As contas são
// as do original (D14); as correções estão na lista de revisão de docs/levantamento.md.
// O teste fixa o texto gerado para cada receita: mudar uma regra muda a dose copiada.

type Rule = { match: (line: string) => boolean; dose?: (kg: number) => { amount: number; unit: 'GOTAS' | 'ML' } }

const drops = (amount: number) => ({ amount, unit: 'GOTAS' as const })
const ml = (amount: number) => ({ amount, unit: 'ML' as const })
const halfMl = (value: number) => ml(Math.max(1, Math.round(value * 2) / 2))

const RULES: readonly Rule[] = [
  { match: (l) => l.includes('DIPIRONA') && l.includes('MG/ML'), dose: (kg) => drops(Math.min(Math.round(kg), 40)) },
  { match: (l) => l.includes('CETOPROFENO') || l.includes('CETOTPROFENO'), dose: (kg) => drops(Math.round(kg)) },
  { match: (l) => l.includes('SEKI'), dose: (kg) => ml(kg < 15 ? 5 : 10) },
  { match: (l) => l.includes('BROMOPRIDA'), dose: (kg) => drops(Math.round(kg)) },
  { match: (l) => l.includes('PREDNISOLONA') || l.includes('PREDISIM'), dose: (kg) => halfMl(kg / 3) },
  { match: (l) => l.includes('NIMESULIDA') && l.includes('MG/ML'), dose: (kg) => drops(Math.round(kg * 2)) },
  { match: (l) => l.includes('ONDASETRONA') || l.includes('ONDANSETRONA'), dose: (kg) => ml(kg <= 15 ? 5 : 10) },
  { match: (l) => l.includes('AMOXICILINA') && l.includes('MG/5ML'), dose: (kg) => halfMl((kg * 25) / 50) },
  { match: (l) => l.includes('CEFALEXINA') && l.includes('MG/5ML'), dose: (kg) => halfMl((kg * 25) / 50) },
  { match: (l) => l.includes('AZITROMICINA') && l.includes('MG/5ML'), dose: (kg) => halfMl((kg * 10) / 40) },
  { match: (l) => (l.includes('BACTRIM') || l.includes('SULFAMETOXAZOL')) && !/400\s*\+\s*80/.test(l), dose: (kg) => halfMl(kg * 0.5) },
  { match: (l) => l.includes('LORATADINA') && l.includes('MG/ML'), dose: (kg) => ml(kg <= 30 ? 5 : 10) },
  { match: (l) => l.includes('FLORATIL') },
  { match: (l) => l.includes('ZINCO') },
]

const NUMBERED = /^\s*\d+\)/
const WEIGHT_BAND = /^\s*[≤<>≥]=?\s*\d+(?:[,.]\d+)?\s*KG/i

const PATTERN = { GOTAS: /\d+\s*GOTAS/gi, ML: /\d+(?:[,.]\d+)?\s*ML/gi }

function rewrite(line: string, dose: { amount: number; unit: 'GOTAS' | 'ML' }): string | null {
  if (line.search(PATTERN[dose.unit]) < 0) return null
  const amount = String(dose.amount).replace('.', ',')
  return line.replace(PATTERN[dose.unit], `${amount} ${dose.unit}`).replace(/ POR KG\b/i, '')
}

export const MIN_WEIGHT_KG = 1

export function weighText(text: string, kg: number): { text: string; calculated: boolean } {
  let rule: Rule | undefined
  let calculated = false
  const lines = text.split('\n').map((line) => {
    const upper = line.toUpperCase()
    rule = RULES.find((r) => r.match(upper)) ?? (NUMBERED.test(line) ? undefined : rule)
    const isDirection = upper.includes('TOMAR') || upper.includes('USAR') || upper.includes('APLICAR')
    const rewritten = isDirection && !WEIGHT_BAND.test(line) && rule?.dose ? rewrite(line, rule.dose(kg)) : null
    if (rewritten === null) return line
    calculated = true
    return rewritten
  })
  return { text: lines.join('\n'), calculated }
}

export function needsWeight(title: string, category: string, text: string): boolean {
  return /\bPED\b|PEDIÁT/i.test(title) || category === 'PEDIATRIA' || /SEKI|XAROPE/i.test(text)
}

type Swap = { id: string; label: string; first: RegExp; second: RegExp; replacement: string; firstLength: number }

export const SWAPS: readonly Swap[] = [
  {
    id: 'm_geca2',
    label: 'Substituir ondansetrona por bromoprida',
    first: /^2\)\s*ONDANSETRONA/i,
    second: /^6\)\s*BROMOPRIDA/i,
    replacement: '2) BROMOPRIDA 4 MG/ML-----------------------------------1 FRASCO\nTOMAR 1 GOTAS POR KG DE 8/8 HORAS SE NAUSEA OU VOMITO',
    firstLength: 3,
  },
  {
    id: 'm_ivas3',
    label: 'Substituir cetoprofeno por predisim',
    first: /^2\)\s*CETOPROFENO/i,
    second: /^5\)\s*PREDNISOLONA/i,
    replacement: '2)PREDNISOLONA 3MG/ML---------------------------------1 FRASCO\nTOMAR 1 ML POR DIA POR 5 DIAS',
    firstLength: 2,
  },
]

export function swapFor(id: string): Swap | undefined {
  return SWAPS.find((s) => s.id === id)
}

export function applySwap(swap: Swap, text: string): string {
  const lines = text.split('\n')
  const first = lines.findIndex((l) => swap.first.test(l))
  const second = lines.findIndex((l) => swap.second.test(l))
  if (first < 0 || second < 0) return text
  const out: string[] = []
  for (let i = 0; i < lines.length; ) {
    if (i === first) {
      out.push(swap.replacement)
      i += swap.firstLength
    } else if (i === second) {
      if (out.at(-1)?.trim() === '') out.pop()
      i += 2
    } else {
      out.push(lines[i] ?? '')
      i++
    }
  }
  return out.join('\n')
}
