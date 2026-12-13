// Prescrição hospitalar do MedDeck (gerarLinhasInternacao). Listas, textos e a ordem das
// linhas são os do original (D13); o teste fixa as linhas geradas.

import { parsePositive } from './numbers'

export type Choice = { value: string; label: string }
export type InsulinRow = { range: string; dose: string }
export type ProtocolId = 'conservador' | 'intensivo' | 'hospitalar'

export const FREE_DIET = '__livre__'

const DEFAULT_DIET = 'Dieta geral'
const DEFAULT_SOLUTION = 'SF 0,9%'

export const DIETS: readonly string[] = [
  DEFAULT_DIET,
  'Dieta para idade',
  'Dieta zero (jejum)',
  'Dieta hipossódica',
  'Dieta para diabético',
  'Dieta para diabético hipossódica',
  'Dieta pastosa',
  'Dieta líquida',
  'Dieta por SNE',
]

export const SOLUTIONS: readonly string[] = [DEFAULT_SOLUTION, 'Glicofisiológico', 'SG 5%', 'Ringer Lactato', 'SG 10%', 'NaCl 3%']

export const REPEATS: readonly Choice[] = [
  { value: '', label: 'Dose única' },
  { value: '6/6h', label: '6/6h' },
  { value: '8/8h', label: '8/8h' },
  { value: '12/12h', label: '12/12h' },
  { value: '24/24h', label: '24/24h' },
  { value: 'contínuo', label: 'Contínuo' },
]

export const ADDITIVES: readonly string[] = ['KCl 19,1% 10ml', 'MgSO4 10% 10ml', 'Glicose 50% 10ml', 'Complexo B 1 amp']

export const MAIN_MEDS: readonly { text: string; on: boolean }[] = [
  { text: 'Dipirona 1 amp (2g) + SF 100ml EV — 6/6h SN (dor/febre)', on: true },
  { text: 'Bromoprida 1 amp + SF 100ml EV — 8/8h SN (náuseas)', on: true },
  { text: 'Tramadol 100mg (1 amp) + SF 100ml EV — 8/8h SN (dor intensa)', on: false },
]

export const ANTIBIOTICS: readonly Choice[] = [
  { label: 'Ceftriaxona 2g', value: 'Ceftriaxona 2g + SF 250ml EV 1x/dia' },
  { label: 'Metronidazol', value: 'Metronidazol 500mg + SF 100ml EV 8/8h' },
  { label: 'Amp+Sulbact', value: 'Ampicilina+Sulbactam 3g + SF 100ml EV 6/6h' },
  { label: 'Cipro EV', value: 'Ciprofloxacino 400mg EV 12/12h' },
  { label: 'Pip+Tazo', value: 'Piperacilina+Tazobactam 4,5g + SF 100ml EV 6/6h' },
  { label: 'Meropenem', value: 'Meropenem 1g + SF 100ml EV 8/8h' },
  { label: 'Clinda EV', value: 'Clindamicina 600mg + SF 100ml EV 8/8h' },
]

export const PROTOCOLS: Readonly<Record<ProtocolId, { label: string; rows: readonly InsulinRow[] }>> = {
  conservador: {
    label: 'Conservador',
    rows: rows([
      ['< 70 mg/dL', 'HIPOGLICEMIA — Glicose 50% 30ml EV + Avisar médico'],
      ['70-140 mg/dL', 'Sem insulina'],
      ['141-180 mg/dL', '2 UI SC'],
      ['181-240 mg/dL', '4 UI SC'],
      ['241-300 mg/dL', '6 UI SC'],
      ['301-350 mg/dL', '8 UI SC + Avisar médico'],
      ['> 350 mg/dL', '10 UI SC + Avisar médico urgente'],
    ]),
  },
  intensivo: {
    label: 'Intensivo',
    rows: rows([
      ['< 70 mg/dL', 'HIPOGLICEMIA — Glicose 50% 40ml EV + Avisar médico imediato'],
      ['70-110 mg/dL', 'Sem insulina'],
      ['111-140 mg/dL', '2 UI SC'],
      ['141-180 mg/dL', '4 UI SC'],
      ['181-220 mg/dL', '6 UI SC'],
      ['221-280 mg/dL', '8 UI SC + Avisar médico'],
      ['> 280 mg/dL', '10 UI SC + Avisar médico'],
    ]),
  },
  hospitalar: {
    label: 'Hospitalar Padrão',
    rows: rows([
      ['< 70 mg/dL', 'HIPOGLICEMIA — Glicose 50% 30ml EV + Avisar médico'],
      ['70-140 mg/dL', 'Sem insulina'],
      ['141-180 mg/dL', '2 UI SC'],
      ['181-240 mg/dL', '4 UI SC'],
      ['241-300 mg/dL', '6 UI SC'],
      ['301-400 mg/dL', '8 UI SC + Avisar médico'],
      ['> 400 mg/dL', '10 UI SC + Insulina Regular EV + Avisar médico urgente'],
    ]),
  },
}

export const NURSING: readonly (Choice & { on: boolean })[] = [
  { value: 'SSVV 6/6h', label: 'SSVV 6/6h', on: true },
  { value: 'Controle de débito hídrico', label: 'Débito hídrico', on: true },
  { value: 'Decúbito elevado 30°', label: 'Decúbito 30°', on: true },
  { value: 'Acesso venoso pérvio', label: 'AV pérvio', on: true },
  { value: 'SNE — manutenção', label: 'SNE', on: false },
  { value: 'O2 cateter nasal 2-4 L/min', label: 'O₂ cateter', on: false },
  { value: 'SVD — controle de diurese', label: 'SVD', on: false },
  { value: 'Avisar médico se: FC>100, FR>20, SpO2<94%, PA<90x60 ou febre', label: 'Avisar médico', on: true },
]

export const LABS: readonly Choice[] = [
  { value: 'Hemograma completo', label: 'Hemograma' },
  { value: 'PCR quantitativo', label: 'PCR' },
  { value: 'Glicemia de jejum', label: 'Glicemia' },
  { value: 'Ureia e Creatinina', label: 'Ureia/Creatinina' },
  { value: 'Sódio e Potássio', label: 'Na⁺ / K⁺' },
  { value: 'TGO e TGP (AST/ALT)', label: 'TGO / TGP' },
  { value: 'Lipase e Amilase', label: 'Lipase/Amilase' },
  { value: 'Bilirrubinas total e frações', label: 'Bilirrubinas' },
  { value: 'Coagulograma (TP/TTPa/INR)', label: 'Coagulograma' },
  { value: 'Gasometria arterial', label: 'Gasometria' },
  { value: 'Lactato sérico', label: 'Lactato' },
  { value: 'Urina I e Urocultura', label: 'Urina I / Urocultura' },
  { value: 'Hemoculturas (2 amostras — antes do ATB)', label: 'Hemoculturas' },
  { value: 'TSH e T4 livre', label: 'TSH / T4L' },
  { value: 'Troponina I (seriada 3h)', label: 'Troponina' },
  { value: 'D-dímero', label: 'D-dímero' },
]

export const IMAGING: readonly Choice[] = [
  { value: 'Rx de tórax PA', label: 'Rx Tórax PA' },
  { value: 'Rx de abdômen (decúbito)', label: 'Rx Abdômen' },
  { value: 'ECG de 12 derivações', label: 'ECG 12 deriv.' },
  { value: 'USG de abdômen total', label: 'USG Abdômen Total' },
  { value: 'TC de abdômen total com contraste EV', label: 'TC Abdômen c/ contraste' },
  { value: 'TC de tórax com contraste EV (angioTC)', label: 'TC Tórax / AngioTC' },
  { value: 'TC de crânio sem contraste', label: 'TC Crânio' },
  { value: 'USG de vias urinárias', label: 'USG Vias Urinárias' },
  { value: 'Ecocardiograma', label: 'Ecocardiograma' },
  { value: 'USG Doppler de MMII (TVP)', label: 'Doppler MMII' },
]

export const EXTRAS: readonly Choice[] = [
  { label: 'Omeprazol', value: 'Omeprazol 40mg + AD 10ml EV 1x/dia (jejum)' },
  { label: 'Heparina', value: 'Heparina 5.000 UI SC 8/8h (profilaxia TVP)' },
  { label: 'Enoxaparina', value: 'Enoxaparina 40mg SC 1x/dia (profilaxia TVP)' },
  { label: 'Ondansetrona EV', value: 'Ondansetrona 4mg + AD 8ml EV 8/8h SN' },
  { label: 'Dexa', value: 'Dexametasona 4mg + AD 3ml EV 8/8h' },
  { label: 'Hidrocortisona', value: 'Hidrocortisona 100mg + SF 100ml EV 8/8h' },
  { label: 'AAS', value: 'AAS 100mg VO 1x/dia' },
  { label: 'Glargina', value: 'Insulina Glargina ___ UI SC às 22h' },
  { label: 'Morfina', value: 'Morfina 2mg + AD 8ml EV bolus lento SN' },
  { label: 'Ranitidina', value: 'Ranitidina 50mg + SF 100ml EV 8/8h' },
  { label: 'Furosemida', value: 'Furosemida 20mg + AD 18ml EV 12/12h' },
]

export type Patient = { name: string; birth: string; weight: string; diagnosis: string; allergies: string }

export type Admission = {
  patient: Patient
  diet: string
  freeDiet: string
  solution: string
  volume: string
  hours: string
  repeat: string
  additives: readonly string[]
  mainMeds: readonly { text: string; on: boolean }[]
  antibiotics: readonly string[]
  glucose: boolean
  protocol: ProtocolId
  insulin: readonly InsulinRow[]
  nursing: readonly string[]
  labs: readonly string[]
  labExtras: readonly string[]
  imaging: readonly string[]
  imagingExtras: readonly string[]
  extras: readonly string[]
}

export function emptyAdmission(): Admission {
  return {
    patient: { name: '', birth: '', weight: '', diagnosis: '', allergies: '' },
    diet: DEFAULT_DIET,
    freeDiet: '',
    solution: DEFAULT_SOLUTION,
    volume: '',
    hours: '',
    repeat: '',
    additives: [],
    mainMeds: MAIN_MEDS,
    antibiotics: [],
    glucose: false,
    protocol: 'conservador',
    insulin: PROTOCOLS.conservador.rows,
    nursing: NURSING.filter((n) => n.on).map((n) => n.value),
    labs: [],
    labExtras: [],
    imaging: [],
    imagingExtras: [],
    extras: [],
  }
}

function parseVolume(input: string): number | null {
  const text = input.trim()
  return parsePositive(/^\d{1,3}(\.\d{3})+$/.test(text) ? text.replaceAll('.', '') : text)
}

export function drip(volume: string, hours: string): { dropsPerMin: number; mlPerHour: number } | null {
  const ml = parseVolume(volume)
  const h = parsePositive(hours)
  if (ml === null || h === null) return null
  const rate = { dropsPerMin: Math.round(ml / (h * 3)), mlPerHour: Math.round(ml / h) }
  return rate.dropsPerMin > 0 ? rate : null
}

function inOrder(options: readonly Choice[], chosen: readonly string[]): string[] {
  return options.map((o) => o.value).filter((v) => chosen.includes(v))
}

function filled(items: readonly string[]): string[] {
  return items.map((t) => t.trim()).filter(Boolean)
}

function hydrationLine(a: Admission): string | null {
  const rate = drip(a.volume, a.hours)
  if (!rate) return null
  const additives = ADDITIVES.filter((x) => a.additives.includes(x))
  let line = `${a.solution} ${a.volume.trim()}ml EV — ${a.hours.trim()}h (${rate.dropsPerMin} gts/min | ${rate.mlPerHour} ml/h)`
  if (a.repeat) line += ` — ${a.repeat}`
  if (additives.length) line += ` + ${additives.join(' + ')}`
  return line
}

function glucoseLine(a: Admission): string | null {
  if (!a.glucose) return null
  const ranges = a.insulin.filter((r) => r.range || r.dose).map((r) => `${r.range}: ${r.dose}`)
  return `Dextro capilar 4/4h + Insulina Regular SC (${PROTOCOLS[a.protocol].label}): ${ranges.join(' | ')}`
}

function listLine(title: string, items: readonly string[], separator: string): string | null {
  return items.length ? `${title}: ${items.join(separator)}` : null
}

export function admissionLines(a: Admission): string[] {
  const diet = a.diet === FREE_DIET ? a.freeDiet.trim() : a.diet
  const lines = [
    diet,
    hydrationLine(a),
    ...filled(a.mainMeds.filter((m) => m.on).map((m) => m.text)),
    ...filled(a.antibiotics),
    glucoseLine(a),
    listLine('Cuidados de enfermagem', inOrder(NURSING, a.nursing), '; '),
    listLine('Exames laboratoriais', [...inOrder(LABS, a.labs), ...filled(a.labExtras)], ' | '),
    listLine('Exames de imagem', [...inOrder(IMAGING, a.imaging), ...filled(a.imagingExtras)], ' | '),
    ...filled(a.extras),
  ]
  return lines.filter((line): line is string => Boolean(line))
}

function rows(pairs: readonly (readonly [string, string])[]): InsulinRow[] {
  return pairs.map(([range, dose]) => ({ range, dose }))
}
