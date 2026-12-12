// Monta o texto do exame físico "Cirurgia" do MedDeck. Os textos de saída são os do
// original, palavra por palavra (D13); a ordem das partes também. Mudar uma frase aqui
// muda o que vai para o prontuário: o teste ao lado fixa a saída.

type Choice = readonly [label: string, text: string]

export const CHOICES = {
  geral: { label: 'Estado geral', options: [['BEG', 'BEG'], ['REG', 'REG'], ['MEG', 'MEG']] },
  acv: {
    label: 'Aparelho cardiovascular',
    options: [
      ['BRNF 2T s/ sopros', 'BRNF EM 2 TEMPOS, S/ SOPROS.'],
      ['BRNF 2T c/ sopros', 'BRNF EM 2 TEMPOS, COM SOPROS.'],
      ['Arrítmico 2T', 'ARRÍTMICO EM 2 TEMPOS.'],
    ],
  },
  ar: {
    label: 'Aparelho respiratório',
    options: [
      ['MV+ bilateral s/ RA, eupneico', 'MV+ FISIOLÓGICOS BILATERALMENTE, S/ RA. EUPNEICO(A).'],
      ['MV+ bilateral c/ RA', 'MV+ BILATERALMENTE COM RUÍDOS ADVENTÍCIOS.'],
      ['MV reduzido bilateral', 'MV REDUZIDO BILATERALMENTE.'],
    ],
  },
  inspecao: {
    label: 'Inspeção abdominal',
    options: [
      ['Plano e simétrico', 'ABDOME PLANO E SIMÉTRICO'],
      ['Globoso', 'ABDOME GLOBOSO'],
      ['Distendido', 'ABDOME DISTENDIDO'],
      ['Escavado', 'ABDOME ESCAVADO'],
    ],
  },
  rha: {
    label: 'RHA',
    options: [
      ['Presentes e normoativos', 'RHA PRESENTES E NORMOATIVOS'],
      ['Aumentados', 'RHA AUMENTADOS'],
      ['Diminuídos', 'RHA DIMINUÍDOS'],
      ['Ausentes', 'RHA AUSENTES'],
    ],
  },
  superficial: {
    label: 'Palpação superficial',
    options: [
      ['Flácido e indolor', 'FLÁCIDO E INDOLOR À PALPAÇÃO SUPERFICIAL'],
      ['Flácido com dor', 'FLÁCIDO COM DOR À PALPAÇÃO SUPERFICIAL'],
      ['Tenso e doloroso', 'TENSO E DOLOROSO À PALPAÇÃO SUPERFICIAL'],
      ['Abdome em tábua', 'ABDOME EM TÁBUA'],
    ],
  },
  profunda: {
    label: 'Palpação profunda',
    options: [
      ['Indolor', 'INDOLOR À PALPAÇÃO PROFUNDA'],
      ['Dolorosa', 'DOLOROSO À PALPAÇÃO PROFUNDA'],
      ['Massa palpável', 'MASSA PALPÁVEL À PALPAÇÃO PROFUNDA'],
    ],
  },
  pupilas: {
    label: 'Pupilas',
    options: [['PIRF', 'PIRF'], ['Anisocóricas', 'ANISOCÓRICAS'], ['Midriáticas', 'MIDRIÁTICAS'], ['Miióticas', 'MIIÓTICAS']],
  },
  glasgow: {
    label: 'Glasgow',
    options: [['G15', '15'], ['G14', '14'], ['G13', '13'], ['G12', '12'], ['≤10', '≤10']],
  },
} as const satisfies Record<string, { label: string; options: readonly Choice[] }>

export type ChoiceKey = keyof typeof CHOICES

type Toggle = { label: string; normal: Choice; abnormal: Choice; grades: number }

export const TOGGLES = {
  coloracao: { label: 'Coloração', normal: ['Corado(a)', 'CORADO(A)'], abnormal: ['Descorado(a)', 'DESCORADO(A)'], grades: 4 },
  hidratacao: { label: 'Hidratação', normal: ['Hidratado(a)', 'HIDRATADO(A)'], abnormal: ['Desidratado(a)', 'DESIDRATADO(A)'], grades: 4 },
  ictericia: { label: 'Icterícia', normal: ['Anictérico(a)', 'ANICTÉRICO(A)'], abnormal: ['Ictérico(a)', 'ICTÉRICO(A)'], grades: 4 },
  cianose: { label: 'Cianose', normal: ['Acianótico(a)', 'ACIANÓTICO(A)'], abnormal: ['Cianótico(a)', 'CIANÓTICO(A)'], grades: 3 },
  temperatura: { label: 'Temperatura', normal: ['Afebril', 'AFEBRIL'], abnormal: ['Febril', 'FEBRIL'], grades: 0 },
  consciencia: { label: 'Consciência', normal: ['LOTE', 'LOTE'], abnormal: ['Desorientado(a)', 'DESORIENTADO(A)'], grades: 0 },
  mmii: { label: 'MMII', normal: ['S/ edema, bem perfundidos', 'BEM PERFUNDIDOS, S/ EDEMAS'], abnormal: ['Edema presente', 'EDEMA'], grades: 4 },
} as const satisfies Record<string, Toggle>

export type ToggleKey = keyof typeof TOGGLES

export const SIGNS = {
  db: ['DB', 'DB'],
  murphy: ['Murphy', 'MURPHY'],
  giordano: ['Giordano', 'GIORDANO'],
  blumberg: ['Blumberg', 'BLUMBERG'],
  rovsing: ['Rovsing', 'ROVSING'],
  psoas: ['Psoas', 'PSOAS'],
} as const satisfies Record<string, Choice>

export type SignKey = keyof typeof SIGNS

export const QUADRANTS = [
  ['HDE', 'HDE'],
  ['Epigástrio', 'EPIGÁSTRIO'],
  ['HDD', 'HDD'],
  ['Flanco E', 'FLANCO E'],
  ['Mesogástrio', 'MESOGÁSTRIO'],
  ['Flanco D', 'FLANCO D'],
  ['FIE', 'FIE'],
  ['Hipogástrio', 'HIPOGÁSTRIO'],
  ['FID', 'FID'],
] as const satisfies readonly Choice[]

export const VITALS = {
  pa: { label: 'PA (mmHg)', prefix: 'PA: ', suffix: 'mmHg' },
  fc: { label: 'FC (bpm)', prefix: 'FC: ', suffix: 'bpm' },
  spo2: { label: 'SpO2 (%)', prefix: 'SpO2: ', suffix: '%' },
  temp: { label: 'Temp (°C)', prefix: 'T: ', suffix: '°C' },
} as const

export type VitalKey = keyof typeof VITALS

export type Finding = { normal: boolean; grade: number }

export type Exam = {
  choices: Record<ChoiceKey, number>
  toggles: Record<ToggleKey, Finding>
  signs: Record<SignKey, boolean>
  quadrants: readonly string[]
  vitals: Record<VitalKey, string>
}

function fill<K extends string, V>(keys: readonly K[], make: () => V): Record<K, V> {
  return Object.fromEntries(keys.map((k) => [k, make()])) as Record<K, V>
}

export function normalExam(): Exam {
  return {
    choices: fill(Object.keys(CHOICES) as ChoiceKey[], () => 0),
    toggles: fill(Object.keys(TOGGLES) as ToggleKey[], () => ({ normal: true, grade: 0 })),
    signs: fill(Object.keys(SIGNS) as SignKey[], () => false),
    quadrants: [],
    vitals: fill(Object.keys(VITALS) as VitalKey[], () => ''),
  }
}

export function markFinding(finding: Finding, normal: boolean): Finding {
  return { ...finding, normal }
}

export function markGrade(finding: Finding, grade: number): Finding {
  return { ...finding, grade: finding.grade === grade ? 0 : grade }
}

function choice(exam: Exam, key: ChoiceKey): string {
  const options: readonly [Choice, ...Choice[]] = CHOICES[key].options
  return (options[exam.choices[key]] ?? options[0])[1]
}

function finding(exam: Exam, key: ToggleKey): string {
  const spec = TOGGLES[key]
  const { normal, grade } = exam.toggles[key]
  if (normal) return spec.normal[1]
  const crosses = grade > 0 && grade <= spec.grades ? ` ${'+'.repeat(grade)}/4` : ''
  return spec.abnormal[1] + crosses
}

function vitalsLine(exam: Exam): string {
  const parts = (Object.keys(VITALS) as VitalKey[])
    .map((key) => [VITALS[key], exam.vitals[key].trim()] as const)
    .filter(([, value]) => value)
    .map(([spec, value]) => spec.prefix + value + spec.suffix)
  return parts.length ? parts.join(' | ') + '.' : ''
}

function abdomenLine(exam: Exam): string {
  const parts = [choice(exam, 'inspecao'), choice(exam, 'rha'), choice(exam, 'superficial'), choice(exam, 'profunda')]
  if (exam.quadrants.length) parts.push('DOR EM: ' + exam.quadrants.join(', '))
  parts.push('SEM VISCEROMEGALIAS')
  for (const key of Object.keys(SIGNS) as SignKey[]) {
    parts.push(`${SIGNS[key][1]} ${exam.signs[key] ? 'POSITIVO' : 'NEGATIVO'}`)
  }
  return 'ABD: ' + parts.join(', ') + '.'
}

export function examText(exam: Exam): string {
  const general = [
    choice(exam, 'geral'),
    finding(exam, 'coloracao'),
    finding(exam, 'hidratacao'),
    finding(exam, 'temperatura'),
    finding(exam, 'ictericia'),
    finding(exam, 'cianose'),
    finding(exam, 'consciencia'),
  ]
  const lines = [general.join(', ') + '.', vitalsLine(exam)]
  lines.push(
    'ACV: ' + choice(exam, 'acv'),
    'AR: ' + choice(exam, 'ar'),
    abdomenLine(exam),
    'EXT: ' + finding(exam, 'mmii') + ', PULSOS SIMÉTRICOS.',
    `NEURO: PUPILAS ${choice(exam, 'pupilas')}, SEM DÉFICITS FOCAIS, GLASGOW ${choice(exam, 'glasgow')}.`,
  )
  return lines.filter(Boolean).join('\n')
}
