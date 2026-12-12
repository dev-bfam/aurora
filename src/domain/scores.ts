import type { Line } from './calculators/result'

// Os escores seguem a pontuação publicada de cada instrumento; os textos de
// interpretação e as faixas de corte são os do MedDeck. Onde o original pontuava
// diferente do publicado (Glasgow, NEWS2, Child-Pugh, CIWA-Ar, Rockall), a diferença
// está na lista de revisão da usuária (docs/levantamento.md). Os testes ao lado fixam
// cada total e cada faixa.

export type Option = { label: string; points: number }

export type ScoreItem =
  | { kind: 'check'; label: string; points: number }
  | { kind: 'choice'; label: string; options: readonly Option[]; compact?: boolean }

export type ScoreDef = {
  id: string
  title: string
  description: string
  items: readonly ScoreItem[]
  interpret: (total: number, points: readonly number[]) => Line
}

export type Answer = boolean | number | null
export type ScoreResult = { kind: 'done'; total: number; verdict: Line } | { kind: 'missing'; labels: string[] }

export function initialAnswers(score: ScoreDef): Answer[] {
  return score.items.map((item) => (item.kind === 'check' ? false : null))
}

export function evaluate(score: ScoreDef, answers: readonly Answer[]): ScoreResult {
  const points: number[] = []
  const missing: string[] = []
  score.items.forEach((item, i) => {
    const answer = answers[i]
    if (item.kind === 'check') {
      points.push(answer === true ? item.points : 0)
      return
    }
    const option = typeof answer === 'number' ? item.options[answer] : undefined
    if (option) points.push(option.points)
    else missing.push(item.label)
  })
  if (missing.length) return { kind: 'missing', labels: missing }
  const total = points.reduce((sum, p) => sum + p, 0)
  return { kind: 'done', total, verdict: score.interpret(total, points) }
}

const check = (label: string, points: number): ScoreItem => ({ kind: 'check', label, points })
const choice = (label: string, options: readonly [string, number][]): ScoreItem => ({
  kind: 'choice',
  label,
  options: options.map(([l, points]) => ({ label: l, points })),
})
const zeroToSeven = (label: string, max = 7): ScoreItem => ({
  kind: 'choice',
  label,
  options: Array.from({ length: max + 1 }, (_, n) => ({ label: String(n), points: n })),
  compact: true,
})

const low = (text: string): Line => ({ text })
const warn = (text: string): Line => ({ text, tone: 'cuidado' })
const high = (text: string): Line => ({ text, tone: 'alerta' })

export const SCORES: readonly ScoreDef[] = [
  {
    id: 'cha2ds2',
    title: 'CHA₂DS₂-VASc',
    description: 'Risco de AVC em FA. Anticoagular se ≥2 (homens) ou ≥3 (mulheres)',
    items: [
      check('ICC', 1),
      check('HAS', 1),
      choice('Idade', [['< 65 anos', 0], ['65-74 anos', 1], ['≥75 anos', 2]]),
      check('DM', 1),
      check('AVC/AIT prévio', 2),
      check('Doença vascular', 1),
      check('Sexo feminino', 1),
    ],
    interpret: (s) =>
      s === 0
        ? low('Sem indicação de anticoagulação')
        : s === 1
          ? warn('Considerar anticoagulação (preferir em homens)')
          : high('Anticoagulação indicada'),
  },
  {
    id: 'wells-tep',
    title: 'Wells (TEP)',
    description: 'Probabilidade clínica de TEP',
    items: [
      check('Sinais clínicos de TVP', 3),
      check('TEP é o diagnóstico mais provável', 3),
      check('FC >100 bpm', 1.5),
      check('Imobilização ≥3 dias ou cirurgia <4 sem', 1.5),
      check('TVP/TEP prévio', 1.5),
      check('Hemoptise', 1),
      check('Câncer ativo', 1),
    ],
    interpret: (s) =>
      s < 2 ? low('Baixa probabilidade — D-dímero') : s <= 6 ? warn('Moderada — D-dímero ou angio-TC') : high('Alta — angio-TC direta'),
  },
  {
    id: 'wells-tvp',
    title: 'Wells (TVP)',
    description: 'Probabilidade clínica de TVP',
    items: [
      check('Câncer ativo', 1),
      check('Paralisia/imobilização de MMII', 1),
      check('Acamado >3 dias ou cirurgia <12 sem', 1),
      check('Dor à palpação trajeto venoso', 1),
      check('Edema de toda a perna', 1),
      check('Edema panturrilha >3 cm', 1),
      check('Edema depressível unilateral', 1),
      check('Veias colaterais superficiais', 1),
      check('TVP prévia', 1),
      check('Diagnóstico alternativo provável', -2),
    ],
    interpret: (s) => (s < 1 ? low('Baixa probabilidade') : s < 3 ? warn('Moderada — D-dímero') : high('Alta — USG Doppler')),
  },
  {
    id: 'qsofa',
    title: 'qSOFA',
    description: 'Triagem rápida de sepse fora da UTI',
    items: [
      check('FR ≥22 irpm', 1),
      check('Alteração do nível de consciência (Glasgow <15)', 1),
      check('PAS ≤100 mmHg', 1),
    ],
    interpret: (s) => (s < 2 ? low('Baixo risco') : high('Alto risco — investigar sepse e considerar UTI')),
  },
  {
    id: 'alvarado',
    title: 'Alvarado (Apendicite)',
    description: 'MANTRELS — Score para apendicite aguda. ≥7 = alta probabilidade cirúrgica',
    items: [
      check('Migração da dor para FID', 1),
      check('Anorexia', 1),
      check('Náuseas / Vômitos', 1),
      check('Dor em FID à palpação', 2),
      check('Descompressão brusca (Blumberg)', 1),
      check('Temperatura > 37,3°C', 1),
      check('Leucocitose > 10.000', 2),
      check('Desvio à esquerda', 1),
    ],
    interpret: (s) =>
      s <= 3
        ? low('Baixa probabilidade — alta com orientações')
        : s <= 6
          ? warn('Moderada — observação e reexame')
          : high('Alta probabilidade — avaliação cirúrgica imediata'),
  },
  {
    id: 'news2',
    title: 'NEWS2',
    description: 'Detecção precoce de deterioração clínica',
    items: [
      choice('Frequência respiratória (irpm)', [['≤8', 3], ['9-11', 1], ['12-20', 0], ['21-24', 2], ['≥25', 3]]),
      choice('SatO₂ (escala 1)', [['≤91%', 3], ['92-93%', 2], ['94-95%', 1], ['≥96%', 0]]),
      check('Em uso de O₂ suplementar', 2),
      choice('PAS (mmHg)', [['≤90', 3], ['91-100', 2], ['101-110', 1], ['111-219', 0], ['≥220', 3]]),
      choice('FC (bpm)', [['≤40', 3], ['41-50', 1], ['51-90', 0], ['91-110', 1], ['111-130', 2], ['≥131', 3]]),
      check('Confuso/sonolento', 3),
      choice('Temperatura (°C)', [['≤35,0', 3], ['35,1-36,0', 1], ['36,1-38,0', 0], ['38,1-39,0', 1], ['≥39,1', 2]]),
    ],
    interpret: (s, points) =>
      s >= 7
        ? high('Alto risco — emergência clínica, UTI')
        : s >= 5
          ? warn('Médio risco — avaliação urgente')
          : points.includes(3)
            ? warn('Baixo-médio risco: um parâmetro com 3 pontos — avaliação urgente')
            : low('Baixo risco'),
  },
  {
    id: 'curb65',
    title: 'CURB-65',
    description: 'Gravidade de pneumonia comunitária',
    items: [
      check('Confusão mental nova', 1),
      check('Ureia >50 mg/dL (>7 mmol/L)', 1),
      check('FR ≥30 irpm', 1),
      check('PAS <90 ou PAD ≤60', 1),
      check('Idade ≥65 anos', 1),
    ],
    interpret: (s) =>
      s < 2
        ? low('Tratamento ambulatorial')
        : s === 2
          ? warn('Internação curta ou ambulatório supervisionado')
          : high('Internação. ≥4: considerar UTI'),
  },
  {
    id: 'glasgow',
    title: 'Glasgow (resumo)',
    description: 'Marque os melhores. AVO + RV + RM. Mín 3, máx 15',
    items: [
      choice('Abertura ocular', [['Espontânea', 4], ['Ao chamado', 3], ['À dor', 2], ['Nenhuma', 1]]),
      choice('Resposta verbal', [
        ['Orientada', 5],
        ['Confusa', 4],
        ['Palavras inapropriadas', 3],
        ['Sons incompreensíveis', 2],
        ['Nenhuma', 1],
      ]),
      choice('Resposta motora', [
        ['Obedece comandos', 6],
        ['Localiza dor', 5],
        ['Retirada à dor', 4],
        ['Flexão anormal/decorticação', 3],
        ['Extensão anormal/descerebração', 2],
        ['Nenhuma', 1],
      ]),
    ],
    interpret: (s) => (s >= 13 ? low('TCE leve') : s >= 9 ? warn('TCE moderado') : high('TCE grave — IOT')),
  },
  {
    id: 'hasbled',
    title: 'HAS-BLED',
    description: 'Risco de sangramento em anticoagulado. ≥3 = alto risco',
    items: [
      check('Hipertensão não controlada (PAS >160)', 1),
      check('Função renal alterada (Cr >2.26)', 1),
      check('Função hepática alterada', 1),
      check('AVC prévio', 1),
      check('História de sangramento ou predisposição', 1),
      check('INR lábil (TTR <60%)', 1),
      check('Idade >65 anos', 1),
      check('Uso concomitante de AINE/antiagregante', 1),
      check('Álcool ≥8 doses/semana', 1),
    ],
    interpret: (s) =>
      s < 3 ? low('Risco baixo/moderado') : high('Alto risco de sangramento — cautela + controle dos fatores modificáveis'),
  },
  {
    id: 'childpugh',
    title: 'Child-Pugh',
    description: 'Gravidade da cirrose hepática',
    items: [
      choice('Bilirrubina (mg/dL)', [['< 2', 1], ['2-3', 2], ['> 3', 3]]),
      choice('Albumina (g/dL)', [['> 3,5', 1], ['2,8-3,5', 2], ['< 2,8', 3]]),
      choice('INR', [['< 1,7', 1], ['1,7-2,3', 2], ['> 2,3', 3]]),
      choice('Ascite', [['Ausente', 1], ['Leve', 2], ['Moderada/refratária', 3]]),
      choice('Encefalopatia', [['Ausente', 1], ['Grau 1-2', 2], ['Grau 3-4', 3]]),
    ],
    interpret: (s) =>
      s <= 6
        ? low('Child A — cirrose compensada (sobrevida 95% em 1 ano)')
        : s <= 9
          ? warn('Child B — cirrose moderada (sobrevida 80% em 1 ano)')
          : high('Child C — cirrose descompensada (sobrevida 45% em 1 ano)'),
  },
  {
    id: 'ranson',
    title: 'Ranson (pancreatite biliar — admissão)',
    description: 'Gravidade da pancreatite aguda. ≥3 = grave',
    items: [
      check('Idade >70 anos', 1),
      check('Leucócitos >18.000', 1),
      check('Glicose >220 mg/dL', 1),
      check('LDH >400 U/L', 1),
      check('AST >250 U/L', 1),
    ],
    interpret: (s) =>
      s < 3
        ? low('Pancreatite leve (mortalidade <5%)')
        : s < 5
          ? warn('Pancreatite moderada — UTI')
          : high('Pancreatite grave — UTI, mortalidade alta'),
  },
  {
    id: 'ciwa',
    title: 'CIWA-Ar (abstinência alcoólica)',
    description: 'Guia de manejo. Avaliar cada 2h até CIWA <10',
    items: [
      zeroToSeven('Náuseas/vômitos (leves=1, moderados=4, constantes=7)'),
      zeroToSeven('Tremores (0-7)'),
      zeroToSeven('Sudorese (0-7)'),
      zeroToSeven('Ansiedade (0-7)'),
      zeroToSeven('Agitação (0-7)'),
      zeroToSeven('Alucinação tátil (0-7)'),
      zeroToSeven('Alucinação auditiva (0-7)'),
      zeroToSeven('Alucinação visual (0-7)'),
      zeroToSeven('Cefaleia (0-7)'),
      zeroToSeven('Desorientação (0-4)', 4),
    ],
    interpret: (s) =>
      s < 10
        ? low('Leve — observação, hidratação, tiamina')
        : s < 20
          ? warn('Moderada — BZD (Diazepam 10 mg VO 6/6h)')
          : high('Grave — BZD IV + UTI (risco de delirium tremens)'),
  },
  {
    id: 'rockall',
    title: 'Rockall (HDA)',
    description: 'Risco de mortalidade em HDA. ≥5 = alto risco',
    items: [
      choice('Idade', [['< 60', 0], ['60-79', 1], ['≥80', 2]]),
      choice('Choque', [['Sem choque (FC <100 e PAS ≥100)', 0], ['Taquicardia (FC ≥100 e PAS ≥100)', 1], ['Hipotensão (PAS <100)', 2]]),
      choice('Comorbidade', [['Nenhuma importante', 0], ['IC, DAC ou outra grave', 2], ['IR, IH ou neoplasia disseminada', 3]]),
      choice('Diagnóstico na EDA', [['Mallory-Weiss ou sem lesão', 0], ['Outro diagnóstico benigno', 1], ['Neoplasia do TGI alto', 2]]),
      choice('Estigma de sangramento na EDA', [['Nenhum ou mancha escura', 0], ['Sangue, coágulo aderido ou vaso visível', 2]]),
    ],
    interpret: (s) =>
      s < 3 ? low('Baixo risco (alta precoce possível)') : s < 5 ? warn('Risco moderado') : high('Alto risco de ressangramento e morte'),
  },
]

export function findScore(id: string): ScoreDef | undefined {
  return SCORES.find((s) => s.id === id)
}
