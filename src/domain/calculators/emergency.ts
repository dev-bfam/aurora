import { fixed } from '../numbers'
import { type Dose, type Input, message, type Result } from './result'

// Doses de emergência por peso, iguais às do MedDeck (calcIOT, calcAnafi, calcAsma),
// inclusive a ordem de arredondamento: onde o original arredonda a dose antes de
// calcular o volume, aqui também. Os testes ao lado fixam cada número.

export type Opioid = 'fentanil' | 'alfentanil' | 'remifentanil'
export type Hypnotic = 'propofol' | 'etomidato' | 'cetamina' | 'midazolam'
export type Blocker = 'succinil' | 'rocuronio'

type Drug = {
  name: string
  perKg: readonly number[]
  doseDigits: number
  unit: 'mcg' | 'mg'
  perMl: number
  mlDigits: number
  info: string
  caution?: string
  volumeFromExactDose?: boolean
}

const OPIOIDS: Record<Opioid, Drug> = {
  fentanil: {
    name: 'Fentanil', perKg: [1, 2], doseDigits: 0, unit: 'mcg', perMl: 50, mlDigits: 1,
    info: 'Amp 50mcg/mL (10mL=500mcg)', caution: 'Durante pré-oxigenação, EV lento', volumeFromExactDose: true,
  },
  // 55,4 mcg/mL vem do MedDeck e está em revisão: a apresentação usual é 0,5 mg/mL
  // (500 mcg/mL), o que faria o volume dez vezes menor. Só a usuária troca este número.
  alfentanil: {
    name: 'Alfentanila', perKg: [10, 30], doseDigits: 0, unit: 'mcg', perMl: 55.4, mlDigits: 1,
    info: 'Amp 55,4mcg/mL',
    caution: 'EV bolus lento. Confira a concentração na ampola antes de aspirar: o volume supõe 55,4 mcg/mL, valor em revisão.',
  },
  remifentanil: {
    name: 'Remifentanila', perKg: [0.5, 1], doseDigits: 1, unit: 'mcg', perMl: 50, mlDigits: 2,
    info: 'Amp 50mcg/mL', caution: 'EV bolus lento',
  },
}

const HYPNOTICS: Record<Hypnotic, Drug> = {
  propofol: {
    name: 'Propofol', perKg: [1, 2], doseDigits: 0, unit: 'mg', perMl: 10, mlDigits: 1,
    info: 'Amp 10mg/mL', caution: 'EV bolus — hipotensão possível',
  },
  etomidato: { name: 'Etomidato', perKg: [0.3], doseDigits: 1, unit: 'mg', perMl: 2, mlDigits: 1, info: 'Amp 2mg/mL' },
  cetamina: {
    name: 'Cetamina', perKg: [0.5, 2], doseDigits: 1, unit: 'mg', perMl: 50, mlDigits: 2,
    info: 'Amp 50mg/mL', caution: 'Bom no broncoespasmo/instável',
  },
  midazolam: {
    name: 'Midazolam', perKg: [0.2], doseDigits: 1, unit: 'mg', perMl: 5, mlDigits: 1,
    info: 'Amp 5mg/mL', caution: 'Risco hipotensão',
  },
}

const BLOCKERS: Record<Blocker, Drug> = {
  succinil: {
    name: 'Succinilcolina', perKg: [1, 1.5], doseDigits: 0, unit: 'mg', perMl: 10, mlDigits: 1,
    info: 'Sol 10mg/mL — diluir 100mg em 10mL AD', caution: 'EV lento + 10mL AD — fasciculações → intubar 45-60s',
  },
  rocuronio: {
    name: 'Rocurônio', perKg: [1.2], doseDigits: 0, unit: 'mg', perMl: 10, mlDigits: 1,
    info: 'Amp 10mg/mL (50mg/5mL)', caution: 'Apenas se Sugamadex disponível',
  },
}

function byWeight(drug: Drug, weightKg: number): Dose {
  const exact = drug.perKg.map((k) => weightKg * k)
  const rounded = exact.map((d) => Number(d.toFixed(drug.doseDigits)))
  const forVolume = drug.volumeFromExactDose ? exact : rounded
  return {
    name: drug.name,
    amount: forVolume.map((d) => fixed(d / drug.perMl, drug.mlDigits)).join('-') + ' mL',
    detail: `${rounded.map((d) => fixed(d, drug.doseDigits)).join('-')}${drug.unit} | ${drug.info}`,
    caution: drug.caution,
  }
}

export type IntubationInput = { weightKg: Input; opioid: Opioid; hypnotic: Hypnotic; blocker: Blocker }

export function intubation({ weightKg, opioid, hypnotic, blocker }: IntubationInput): Result {
  if (!weightKg) return message('Preencha o peso')
  return {
    kind: 'done',
    blocks: [
      {
        title: 'Pré-anestésico',
        lines: [{ text: 'O₂ 100% — 10-12 L/min por 3-5 min' }],
        doses: [
          {
            name: 'Lidocaína 2% (20mg/ml)',
            amount: `${fixed((weightKg * 1.5) / 20, 1)} mL`,
            detail: `${fixed(weightKg * 1.5, 1)}mg | EV bolus`,
          },
        ],
      },
      {
        title: 'Indução',
        doses: [byWeight(OPIOIDS[opioid], weightKg), byWeight(HYPNOTICS[hypnotic], weightKg), byWeight(BLOCKERS[blocker], weightKg)],
      },
    ],
    note: 'Administrar nesta ordem, em bolus. Confirmar via aérea antes de iniciar.',
  }
}

function salbutamolMg(weightKg: number): number {
  return Math.max(2.5, Math.min(weightKg * 0.15, 5))
}

export function anaphylaxis({ weightKg }: { weightKg: Input }): Result {
  if (!weightKg) return message('Preencha o peso')
  const adrenaline = Math.min(weightKg * 0.01, weightKg < 30 ? 0.3 : 0.5)
  const hydrocortisone = Math.min(weightKg * 10, 200)
  const diphenhydramine = Math.min(weightKg, 50)
  const promethazine = Math.min(weightKg * 0.25, 25)
  const salbutamol = salbutamolMg(weightKg)
  return {
    kind: 'done',
    blocks: [
      {
        title: '1ª linha',
        doses: [
          {
            name: 'Adrenalina 1:1000 IM (coxa lateral)',
            amount: `${fixed(adrenaline, 2)} mL`,
            detail: `${fixed(adrenaline, 2)}mg | Amp 1mg/mL — repetir em 5-15min se necessário`,
          },
        ],
      },
      {
        title: '2ª linha — adjuvantes',
        doses: [
          {
            name: 'Hidrocortisona EV',
            amount: `${fixed((hydrocortisone / 500) * 10, 1)} mL`,
            detail: `${fixed(hydrocortisone, 0)}mg | Amp 100mg/2mL (50mg/mL) — EV lento`,
          },
          {
            name: 'Difenidramina EV/IM (anti-H1)',
            amount: `${fixed(diphenhydramine / 50, 1)} mL`,
            detail: `${fixed(diphenhydramine, 0)}mg | Amp 50mg/mL — EV lento ou IM`,
          },
          {
            name: 'Prometazina IM/EV (anti-H1)',
            amount: `${fixed(promethazine / 25, 2)} mL`,
            detail: `${fixed(promethazine, 1)}mg | Amp 25mg/mL`,
            caution: 'CONTRAINDICADA < 2 anos (risco apneia)',
          },
        ],
      },
      {
        title: 'Se broncoespasmo',
        doses: [
          {
            name: 'Salbutamol nebulização',
            amount: `${fixed(salbutamol / 5, 2)} mL`,
            detail: `${fixed(salbutamol, 1)}mg | Amp 5mg/mL — completar com SF até 3mL`,
          },
        ],
      },
      {
        title: 'Se hipotensão',
        doses: [
          {
            name: 'SF 0,9%',
            amount: `${Math.round(weightKg * 20)} mL`,
            detail: 'EV rápido (20 mL/kg) — repetir se necessário',
          },
        ],
      },
    ],
    note: 'O2 alto fluxo. Decúbito dorsal pernas elevadas. Monitorizar. Observar min 4-6h após resolução.',
  }
}

export function asthma({ weightKg }: { weightKg: Input }): Result {
  if (!weightKg) return message('Preencha o peso')
  const salbutamol = salbutamolMg(weightKg)
  const small = weightKg < 20
  const prednisolone = Math.min(weightKg, 40)
  const hydrocortisone = Math.min(weightKg * 5, 100)
  const magnesium = Math.min(weightKg * 50, 2000)
  return {
    kind: 'done',
    blocks: [
      {
        title: 'Broncodilatação (repetir 20/20min x3)',
        doses: [
          {
            name: 'Salbutamol nebulização',
            amount: `${fixed(salbutamol / 5, 2)} mL + SF até 3 mL`,
            detail: `${fixed(salbutamol, 1)}mg | Amp 5mg/mL — associar O2 6-8 L/min no nebulizador`,
          },
          {
            name: 'Ipratrópio nebulização',
            amount: `${small ? '1 mL' : '2 mL'} + junto ao salbutamol`,
            detail: `${small ? '250 mcg' : '500 mcg'} | Amp 250mcg/mL — associar nas primeiras 3 doses`,
          },
        ],
      },
      {
        title: 'Corticoide',
        doses: [
          {
            name: 'Prednisolona VO (leve-moderada)',
            amount: `${fixed(prednisolone / 3, 1)} mL`,
            detail: `${fixed(prednisolone, 0)}mg | Susp 3mg/mL — 1-2mg/kg/dia, máx 40mg — manter 3-5 dias`,
          },
          {
            name: 'Hidrocortisona EV (grave)',
            amount: `${fixed(hydrocortisone / 50, 1)} mL`,
            detail: `${fixed(hydrocortisone, 0)}mg | Reconstituir 100mg/2mL=50mg/mL — EV lento — se não tolerar VO`,
          },
        ],
      },
      {
        title: 'Grave refratário',
        // O original mostrava dose/100 mL "diluído a 10 mg/mL", volume dez vezes menor que
        // o dessa concentração. Aqui sai o volume da ampola a 50% (500 mg/mL), que fecha
        // com a dose. Está na lista de revisão da usuária; não trocar sem ela.
        doses: [
          {
            name: 'MgSO4 EV',
            amount: `${fixed(magnesium / 500, 1)} mL de MgSO4 50%`,
            detail: `${fixed(magnesium, 0)}mg | MgSO4 50% (500mg/mL) — diluir em SF — infundir em 20 min`,
          },
        ],
      },
    ],
    note: 'O2 para SatO2 ≥94%. SatO2 <92% = crise grave. Monitorizar FC/FR/SpO2. Se não responder em 1h = UTI.',
  }
}
