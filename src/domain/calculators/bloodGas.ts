import { fixed } from '../numbers'
import { anionGapVerdict } from './electrolytes'
import { type Input, type Line, message, type Result } from './result'

// Mesma leitura do MedDeck (calcGaso): pH, componente primário, compensação esperada,
// PaFi e gradiente A-a, com as mesmas faixas. Uma diferença de propósito: o original
// estimava o ânion gap como Na − HCO₃ − 24, que dá ~92 para valores normais. Aqui o
// ânion gap só aparece com o cloro informado, pela mesma conta da calculadora de AG.

export type BloodGasInput = {
  ph: Input
  paco2: Input
  hco3: Input
  pao2: Input
  fio2: Input
  sodium: Input
  chloride: Input
}

type Disorder = 'ACIDOSE' | 'ALCALOSE' | 'pH NORMAL'
type Component = 'Respiratória' | 'Metabólica' | 'Mista/Indefinida'

export function bloodGas(input: BloodGasInput): Result {
  const { ph, paco2, hco3 } = input
  if (!ph || !paco2 || !hco3) return message('Preencha pH, PaCO₂ e HCO₃')
  const disorder: Disorder = ph < 7.35 ? 'ACIDOSE' : ph > 7.45 ? 'ALCALOSE' : 'pH NORMAL'
  const component = primaryComponent(disorder, paco2, hco3)
  const lines: Line[] = []
  if (component) lines.push({ text: `Componente: ${component}` })
  const compensation = component && expectedCompensation(disorder, component, paco2, hco3)
  if (compensation) lines.push(compensation)
  if (input.sodium && input.chloride) {
    const gap = input.sodium - (input.chloride + hco3)
    const verdict = anionGapVerdict(gap)
    lines.push({ text: `Ânion gap: ${fixed(gap, 1)} mEq/L — ${verdict.text}`, tone: verdict.tone })
  }
  lines.push(...oxygenation(input.pao2, input.fio2 || 21, paco2))
  return {
    kind: 'done',
    verdict: {
      text: `${disorder} (pH ${fixed(ph, 2)})`,
      tone: disorder === 'ACIDOSE' ? 'alerta' : disorder === 'ALCALOSE' ? 'cuidado' : undefined,
    },
    lines,
  }
}

function primaryComponent(disorder: Disorder, paco2: number, hco3: number): Component | null {
  if (disorder === 'ACIDOSE') return paco2 > 45 ? 'Respiratória' : hco3 < 22 ? 'Metabólica' : 'Mista/Indefinida'
  if (disorder === 'ALCALOSE') return paco2 < 35 ? 'Respiratória' : hco3 > 26 ? 'Metabólica' : 'Mista/Indefinida'
  return null
}

function expectedCompensation(disorder: Disorder, component: Component, paco2: number, hco3: number): Line | null {
  if (component === 'Metabólica') {
    const expected = disorder === 'ACIDOSE' ? 1.5 * hco3 + 8 : 0.7 * hco3 + 21
    return judge(`PaCO₂ esperado: ${fixed(expected - 2, 0)}-${fixed(expected + 2, 0)} mmHg`, [
      [paco2 < expected - 2, 'Alcalose resp. adicional'],
      [paco2 > expected + 2, 'Acidose resp. adicional'],
    ])
  }
  if (component !== 'Respiratória') return null
  if (disorder === 'ACIDOSE') {
    const acute = 24 + (paco2 - 40) * 0.1
    const chronic = 24 + (paco2 - 40) * 0.35
    return judge(bicarbonateRange(acute, chronic), [
      [hco3 < acute - 2, 'Acidose metab. adicional'],
      [hco3 > chronic + 2, 'Alcalose metab. adicional'],
    ])
  }
  const acute = 24 - (40 - paco2) * 0.2
  const chronic = 24 - (40 - paco2) * 0.5
  return judge(bicarbonateRange(acute, chronic), [
    [hco3 > acute + 2, 'Alcalose metab. adicional'],
    [hco3 < chronic - 2, 'Acidose metab. adicional'],
  ])
}

function bicarbonateRange(acute: number, chronic: number): string {
  return `HCO₃ esperado: agudo ${fixed(acute, 1)} / crônico ${fixed(chronic, 1)}`
}

function judge(range: string, checks: [failed: boolean, finding: string][]): Line {
  const hit = checks.find(([failed]) => failed)
  return hit ? { text: `${range} — ${hit[1]}`, tone: 'alerta' } : { text: `${range} ✓` }
}

function oxygenation(pao2: Input, fio2: number, paco2: number): Line[] {
  if (!pao2) return []
  const ratio = pao2 / (fio2 / 100)
  const verdict: Line =
    ratio < 200
      ? { text: 'SDRA grave', tone: 'alerta' }
      : ratio < 300
        ? { text: 'SDRA moderada', tone: 'cuidado' }
        : ratio < 400
          ? { text: 'comprometida', tone: 'cuidado' }
          : { text: 'normal' }
  const lines: Line[] = [{ text: `PaFi: ${fixed(ratio, 0)} — ${verdict.text}`, tone: verdict.tone }]
  if (fio2 === 21) {
    const gradient = 713 * 0.21 - paco2 / 0.8 - pao2
    lines.push(
      gradient > 15
        ? { text: `Gradiente A-a: ${fixed(gradient, 0)} mmHg (elevado)`, tone: 'cuidado' }
        : { text: `Gradiente A-a: ${fixed(gradient, 0)} mmHg (normal)` },
    )
  }
  return lines
}
