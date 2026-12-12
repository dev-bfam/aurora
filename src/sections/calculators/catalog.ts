import { type Sex, bodyMassIndex, bodySurface, creatinineClearance } from '../../domain/calculators/body'
import { bloodGas } from '../../domain/calculators/bloodGas'
import { anionGap, calciumCorrection, freeWaterDeficit, sodiumCorrection } from '../../domain/calculators/electrolytes'
import { type Blocker, type Hypnotic, type Opioid, anaphylaxis, asthma, intubation } from '../../domain/calculators/emergency'
import { dobutamine, drip, fentanyl, midazolam, noradrenaline, parkland, transfusion } from '../../domain/calculators/infusion'
import { message, type Result } from '../../domain/calculators/result'
import { splitShift } from '../../domain/calculators/shift'
import { parsePositive } from '../../domain/numbers'

type Option = { value: string; label: string }

type Range = readonly [min: number, max: number]

export type NumberFieldDef = { key: string; label: string; kind: 'number'; hint?: string; range?: Range }

export type FieldDef =
  | NumberFieldDef
  | { key: string; label: string; kind: 'select'; options: readonly Option[]; wide?: boolean }
  | { key: string; label: string; kind: 'time'; initial: string }
  | { key: string; label: string; kind: 'text' }

export type Values = Readonly<Record<string, string>>

export function readNumber(field: NumberFieldDef, text: string): number | null {
  const value = parsePositive(text)
  if (value === null || !field.range) return value
  return value >= field.range[0] && value <= field.range[1] ? value : null
}

class Reader {
  constructor(
    private readonly values: Values,
    private readonly fields: readonly FieldDef[],
  ) {}
  num(key: string) {
    const field = this.fields.find((f): f is NumberFieldDef => f.key === key && f.kind === 'number')
    return field ? readNumber(field, this.values[key] ?? '') : null
  }
  text(key: string) {
    return this.values[key] ?? ''
  }
}

export type CalculatorDef = {
  id: string
  title: string
  description: string
  fields: readonly FieldDef[]
  compute: (read: Reader) => Result
}

export type Group = { title: string; calculators: readonly CalculatorDef[] }

const num = (key: string, label: string, extra?: Pick<NumberFieldDef, 'hint' | 'range'>): FieldDef => ({
  key,
  label,
  kind: 'number',
  ...extra,
})
const weight = num('peso', 'Peso (kg)', { range: [0.1, 300] })
const childWeight = num('peso', 'Peso (kg)', { range: [1, 100] })

function weightAndDose(doseLabel: string) {
  return {
    fields: [weight, num('dose', doseLabel)],
    weightDose: (r: Reader) => ({ weightKg: r.num('peso'), dose: r.num('dose') }),
  }
}

const perMinute = weightAndDose('Dose (mcg/kg/min)')
const perHour = weightAndDose('Dose (mcg/kg/h)')

export const GROUPS: readonly Group[] = [
  {
    title: 'Pediatria',
    calculators: [
      {
        id: 'anafilaxia',
        title: 'Anafilaxia Pediátrica',
        description: 'Baseado em SGAI/WAO 2020. Adrenalina 1:1000 IM coxa lateral — PRIMEIRA LINHA.',
        fields: [childWeight],
        compute: (r) => anaphylaxis({ weightKg: r.num('peso') }),
      },
      {
        id: 'asma',
        title: 'Crise de Asma Pediátrica',
        description: 'GINA 2023 — Broncodilatação + corticoide + O2',
        fields: [childWeight],
        compute: (r) => asthma({ weightKg: r.num('peso') }),
      },
    ],
  },
  {
    title: 'Intubação e sedação',
    calculators: [
      {
        id: 'iot',
        title: 'Sequência Rápida de Intubação (IOT)',
        description: 'Pré-anestésico → Indução (opióide + hipnótico + bloqueador NM)',
        fields: [
          weight,
          {
            key: 'opioide', label: 'Opióide', kind: 'select', wide: true,
            options: [
              { value: 'fentanil', label: 'Fentanil 50mcg/ml — 1-2mcg/kg EV bolus lento' },
              { value: 'alfentanil', label: 'Alfentanila 55,4mcg/ml — 10-30mcg/kg EV bolus' },
              { value: 'remifentanil', label: 'Remifentanila 50mcg/ml — 0,5-1mcg/kg EV bolus' },
            ],
          },
          {
            key: 'hipnotico', label: 'Hipnótico', kind: 'select', wide: true,
            options: [
              { value: 'propofol', label: 'Propofol 10mg/ml — 1-2mg/kg EV bolus' },
              { value: 'etomidato', label: 'Etomidato 2mg/ml — 0,3mg/kg EV bolus' },
              { value: 'cetamina', label: 'Cetamina 50mg/ml — 0,5-2mg/kg EV bolus' },
              { value: 'midazolam', label: 'Midazolam 5mg/ml — 0,2mg/kg EV bolus' },
            ],
          },
          {
            key: 'bloqueador', label: 'Bloqueador NM', kind: 'select', wide: true,
            options: [
              { value: 'succinil', label: 'Succinilcolina 10mg/ml — 1-1,5mg/kg EV bolus' },
              { value: 'rocuronio', label: 'Rocurônio 10mg/ml — 1,2mg/kg EV bolus' },
            ],
          },
        ],
        compute: (r) =>
          intubation({
            weightKg: r.num('peso'),
            opioid: r.text('opioide') as Opioid,
            hypnotic: r.text('hipnotico') as Hypnotic,
            blocker: r.text('bloqueador') as Blocker,
          }),
      },
      {
        id: 'fentanil',
        title: 'Fentanil contínuo',
        description: 'Diluição: 10 amp (500mcg) puro = 10ml a 50 mcg/ml. Diluído: 10 amp em 90ml SF = 100ml a 5 mcg/ml',
        fields: perHour.fields,
        compute: (r) => fentanyl(perHour.weightDose(r)),
      },
      {
        id: 'midazolam',
        title: 'Midazolam contínuo',
        description: 'Diluição: 5 amp (75mg) em 35ml SF = 50ml a 1500 mcg/ml (1.5 mg/ml)',
        fields: perMinute.fields,
        compute: (r) => midazolam(perMinute.weightDose(r)),
      },
    ],
  },
  {
    title: 'Drogas vasoativas',
    calculators: [
      {
        id: 'noradrenalina',
        title: 'Noradrenalina',
        description: 'Diluição padrão: 4 amp (16mg) em 234ml SG5% = 250ml a 64 mcg/ml',
        fields: perMinute.fields,
        compute: (r) => noradrenaline(perMinute.weightDose(r)),
      },
      {
        id: 'dobutamina',
        title: 'Dobutamina',
        description: 'Diluição padrão: 1 amp (250mg) em 230ml SG5% = 250ml a 1000 mcg/ml',
        fields: perMinute.fields,
        compute: (r) => dobutamine(perMinute.weightDose(r)),
      },
    ],
  },
  {
    title: 'Soro e reposição',
    calculators: [
      {
        id: 'gotejamento',
        title: 'Gotejamento de soro',
        description: 'Calcula gotas/min e microgotas/min',
        fields: [num('volume', 'Volume (ml)'), num('tempo', 'Tempo (horas)')],
        compute: (r) => drip({ volumeMl: r.num('volume'), hours: r.num('tempo') }),
      },
      {
        id: 'parkland',
        title: 'Parkland (queimadura)',
        description: 'Reposição volêmica em 24h: 4 × peso × %SCQ',
        fields: [weight, num('scq', '% SCQ')],
        compute: (r) => parkland({ weightKg: r.num('peso'), burnedPercent: r.num('scq') }),
      },
      {
        id: 'transfusao',
        title: 'Transfusão (Hb)',
        description: '1 CH eleva Hb ~1 g/dL. Meta geral Hb ≥7 (≥8 em cardiopata)',
        fields: [num('hb', 'Hb atual (g/dL)'), num('alvo', 'Hb alvo')],
        compute: (r) => transfusion({ hb: r.num('hb'), target: r.num('alvo') }),
      },
    ],
  },
  {
    title: 'Ácido-base e eletrólitos',
    calculators: [
      {
        id: 'gasometria',
        title: 'Gasometria Arterial',
        description: 'Interpretação sistemática: pH → PaCO2 → HCO3 → compensação',
        fields: [
          num('ph', 'pH', { range: [6.5, 8] }),
          num('paco2', 'PaCO₂ (mmHg)'),
          num('hco3', 'HCO₃ (mEq/L)'),
          num('pao2', 'PaO₂ (mmHg)'),
          num('fio2', 'FiO₂ (%)', { hint: 'Em porcentagem, de 21 a 100. Em branco, conta 21%.', range: [21, 100] }),
          num('na', 'Na⁺ (mEq/L)'),
          num('cl', 'Cl⁻ (mEq/L)', { hint: 'Com o Na⁺, dá o ânion gap.' }),
        ],
        compute: (r) =>
          bloodGas({
            ph: r.num('ph'),
            paco2: r.num('paco2'),
            hco3: r.num('hco3'),
            pao2: r.num('pao2'),
            fio2: r.num('fio2'),
            sodium: r.num('na'),
            chloride: r.num('cl'),
          }),
      },
      {
        id: 'anion-gap',
        title: 'Anion Gap',
        description: 'AG = Na − (Cl + HCO3). Normal: 8-12 mEq/L',
        fields: [num('na', 'Na'), num('cl', 'Cl'), num('hco3', 'HCO3')],
        compute: (r) => anionGap({ sodium: r.num('na'), chloride: r.num('cl'), bicarbonate: r.num('hco3') }),
      },
      {
        id: 'sodio',
        title: 'Correção de Sódio',
        description: 'Hiponatremia. Variação máx: 8-10 mEq/L em 24h',
        fields: [
          weight,
          num('atual', 'Na atual'),
          num('alvo', 'Na alvo (24h)'),
          {
            key: 'solucao', label: 'Solução', kind: 'select',
            options: [
              { value: '513', label: 'NaCl 3% (513 mEq/L)' },
              { value: '154', label: 'SF 0,9% (154 mEq/L)' },
            ],
          },
        ],
        compute: (r) =>
          sodiumCorrection({
            weightKg: r.num('peso'),
            current: r.num('atual'),
            target: r.num('alvo'),
            solutionMeqL: Number(r.text('solucao')),
          }),
      },
      {
        id: 'agua-livre',
        title: 'Déficit de água livre',
        description: 'Hipernatremia. DAL = 0,6 × peso × (Na/140 − 1)',
        fields: [weight, num('na', 'Na sérico')],
        compute: (r) => freeWaterDeficit({ weightKg: r.num('peso'), sodium: r.num('na') }),
      },
      {
        id: 'calcio',
        title: 'Correção de Cálcio (albumina)',
        description: 'Ca corrigido = Ca + 0,8 × (4 − Alb)',
        fields: [num('ca', 'Ca sérico'), num('alb', 'Albumina')],
        compute: (r) => calciumCorrection({ calcium: r.num('ca'), albumin: r.num('alb') }),
      },
    ],
  },
  {
    title: 'Medidas e função renal',
    calculators: [
      {
        id: 'imc',
        title: 'IMC',
        description: 'Índice de massa corporal',
        fields: [weight, num('altura', 'Altura (cm)')],
        compute: (r) => bodyMassIndex({ weightKg: r.num('peso'), heightCm: r.num('altura') }),
      },
      {
        id: 'superficie',
        title: 'Superfície corporal',
        description: 'Fórmula de Mosteller',
        fields: [weight, num('altura', 'Altura (cm)')],
        compute: (r) => bodySurface({ weightKg: r.num('peso'), heightCm: r.num('altura') }),
      },
      {
        id: 'clearance',
        title: 'Clearance creatinina',
        description: 'Cockcroft-Gault',
        fields: [
          num('idade', 'Idade'),
          weight,
          num('cr', 'Cr (mg/dL)'),
          {
            key: 'sexo', label: 'Sexo', kind: 'select',
            options: [
              { value: 'M', label: 'Masculino' },
              { value: 'F', label: 'Feminino' },
            ],
          },
        ],
        compute: (r) =>
          creatinineClearance({
            age: r.num('idade'),
            weightKg: r.num('peso'),
            creatinine: r.num('cr'),
            sex: r.text('sexo') as Sex,
          }),
      },
    ],
  },
  {
    title: 'Plantão',
    calculators: [
      {
        id: 'plantao',
        title: 'Divisão de Plantão',
        description: 'Divide o plantão entre 2 pessoas. Fim padrão: 07:00 do dia seguinte',
        fields: [
          { key: 'inicio', label: 'Início do plantão', kind: 'time', initial: '19:00' },
          { key: 'fim', label: 'Fim do plantão', kind: 'time', initial: '07:00' },
          { key: 'nome1', label: 'Nome Pessoa 1', kind: 'text' },
          { key: 'nome2', label: 'Nome Pessoa 2', kind: 'text' },
        ],
        compute: (r) =>
          splitShift({ start: r.text('inicio'), end: r.text('fim'), first: r.text('nome1'), second: r.text('nome2') }),
      },
    ],
  },
]

export function findCalculator(id: string): CalculatorDef | undefined {
  return GROUPS.flatMap((g) => g.calculators).find((c) => c.id === id)
}

export function initialValues(calculator: CalculatorDef): Values {
  return Object.fromEntries(
    calculator.fields.map((f) => [f.key, f.kind === 'select' ? (f.options[0]?.value ?? '') : f.kind === 'time' ? f.initial : '']),
  )
}

function isInvalid(field: FieldDef, text: string): boolean {
  if (field.kind === 'select') return !field.options.some((o) => o.value === text)
  return field.kind === 'number' && text.trim() !== '' && readNumber(field, text) === null
}

// Com qualquer valor inválido na tela, nada é calculado: um campo opcional inválido
// (FiO₂, por exemplo) seria tratado como vazio e a conta sairia com o valor padrão.
export function computeResult(calculator: CalculatorDef, values: Values): Result {
  if (calculator.fields.some((f) => isInvalid(f, values[f.key] ?? ''))) {
    return message('Corrija o valor marcado como inválido para calcular.')
  }
  return calculator.compute(new Reader(values, calculator.fields))
}
