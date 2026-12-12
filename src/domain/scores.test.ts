import { describe, expect, it } from 'vitest'
import type { Tone } from './calculators/result'
import { type Answer, evaluate, findScore, initialAnswers, SCORES, type ScoreDef } from './scores'

function score(id: string): ScoreDef {
  const found = findScore(id)
  if (!found) throw new Error(`escore ${id} não existe`)
  return found
}

function answer(id: string, picks: Record<string, boolean | string>) {
  const def = score(id)
  const answers: Answer[] = initialAnswers(def)
  for (const [label, value] of Object.entries(picks)) {
    const i = def.items.findIndex((item) => item.label === label)
    const item = def.items[i]
    if (!item) throw new Error(`item ${label} não existe em ${id}`)
    const picked = item.kind === 'check' ? value === true : item.options.findIndex((o) => o.label === value)
    if (picked === -1) throw new Error(`opção ${String(value)} não existe em ${label}`)
    answers[i] = picked
  }
  return evaluate(def, answers)
}

const NEWS2_NORMAL = {
  'Frequência respiratória (irpm)': '12-20',
  'SatO₂ (escala 1)': '≥96%',
  'PAS (mmHg)': '111-219',
  'FC (bpm)': '51-90',
  'Temperatura (°C)': '36,1-38,0',
}
const CHILD_A = {
  'Bilirrubina (mg/dL)': '< 2',
  'Albumina (g/dL)': '> 3,5',
  INR: '< 1,7',
  Ascite: 'Ausente',
  Encefalopatia: 'Ausente',
}
const ROCKALL_ZERO = {
  Idade: '< 60',
  Choque: 'Sem choque (FC <100 e PAS ≥100)',
  Comorbidade: 'Nenhuma importante',
  'Diagnóstico na EDA': 'Mallory-Weiss ou sem lesão',
  'Estigma de sangramento na EDA': 'Nenhum ou mancha escura',
}

describe('escores', () => {
  it('são os 13 do original, com endereços únicos', () => {
    expect(SCORES).toHaveLength(13)
    expect(new Set(SCORES.map((s) => s.id)).size).toBe(13)
  })

  it('escolhas começam vazias: nenhum veredito antes de responder', () => {
    for (const id of ['cha2ds2', 'news2', 'glasgow', 'childpugh', 'ciwa', 'rockall']) {
      const def = score(id)
      expect(evaluate(def, initialAnswers(def)).kind).toBe('missing')
    }
  })

  it('respostas fora da lista não somam', () => {
    const def = score('glasgow')
    for (const bad of [-1, 99, 1.5, Number.NaN, null]) expect(evaluate(def, [bad, 0, 0]).kind).toBe('missing')
    expect(evaluate(def, [0]).kind).toBe('missing')
  })

  it('CHA₂DS₂-VASc: idade é escolha única', () => {
    expect(answer('cha2ds2', { Idade: '< 65 anos' })).toEqual({
      kind: 'done',
      total: 0,
      verdict: { text: 'Sem indicação de anticoagulação' },
    })
    expect(answer('cha2ds2', { Idade: '≥75 anos', 'Sexo feminino': true })).toMatchObject({ total: 3 })
  })

  it('Wells (TVP) subtrai 2 com diagnóstico alternativo', () => {
    expect(answer('wells-tvp', { 'Câncer ativo': true, 'Diagnóstico alternativo provável': true })).toMatchObject({ total: -1 })
  })

  it('Glasgow vai de 3 a 15', () => {
    expect(
      answer('glasgow', { 'Abertura ocular': 'Nenhuma', 'Resposta verbal': 'Nenhuma', 'Resposta motora': 'Nenhuma' }),
    ).toMatchObject({ total: 3 })
    expect(
      answer('glasgow', { 'Abertura ocular': 'Espontânea', 'Resposta verbal': 'Orientada', 'Resposta motora': 'Obedece comandos' }),
    ).toMatchObject({ total: 15 })
    expect(answer('glasgow', { 'Abertura ocular': 'Espontânea', 'Resposta verbal': 'Nenhuma', 'Resposta motora': 'Obedece comandos' })).toMatchObject({
      total: 11,
    })
  })

  it('Child-Pugh: cada parâmetro vale de 1 a 3, de 5 a 15', () => {
    expect(answer('childpugh', CHILD_A)).toMatchObject({ total: 5 })
    expect(answer('childpugh', { ...CHILD_A, 'Bilirrubina (mg/dL)': '2-3' })).toMatchObject({ total: 6 })
    expect(
      answer('childpugh', {
        'Bilirrubina (mg/dL)': '> 3',
        'Albumina (g/dL)': '< 2,8',
        INR: '> 2,3',
        Ascite: 'Moderada/refratária',
        Encefalopatia: 'Grau 3-4',
      }),
    ).toMatchObject({ total: 15 })
  })

  it('NEWS2: pontuação da escala 1 e alerta de parâmetro isolado com 3', () => {
    expect(answer('news2', NEWS2_NORMAL)).toMatchObject({ total: 0, verdict: { text: 'Baixo risco' } })
    expect(answer('news2', { ...NEWS2_NORMAL, 'FC (bpm)': '111-130' })).toMatchObject({ total: 2 })
    expect(answer('news2', { ...NEWS2_NORMAL, 'Temperatura (°C)': '≤35,0' })).toMatchObject({
      total: 3,
      verdict: { text: 'Baixo-médio risco: um parâmetro com 3 pontos — avaliação urgente', tone: 'cuidado' },
    })
    expect(
      answer('news2', { ...NEWS2_NORMAL, 'Frequência respiratória (irpm)': '21-24', 'Em uso de O₂ suplementar': true, 'PAS (mmHg)': '101-110' }),
    ).toMatchObject({ total: 5 })
  })

  it('CIWA-Ar: cada item de 0 a 7, orientação de 0 a 4', () => {
    const def = score('ciwa')
    const max = def.items.map((item) => (item.kind === 'choice' ? item.options.length - 1 : 0))
    expect(evaluate(def, max)).toMatchObject({ total: 67 })
    expect(evaluate(def, def.items.map(() => 0))).toMatchObject({ total: 0 })
  })

  it('Rockall: hipotensão vale 2', () => {
    expect(answer('rockall', ROCKALL_ZERO)).toMatchObject({ total: 0 })
    expect(answer('rockall', { ...ROCKALL_ZERO, Choque: 'Hipotensão (PAS <100)' })).toMatchObject({ total: 2 })
    expect(answer('rockall', { ...ROCKALL_ZERO, Idade: '≥80', Comorbidade: 'IR, IH ou neoplasia disseminada' })).toMatchObject({ total: 5 })
  })

  const bands: [string, number, string, Tone?][] = [
    ['cha2ds2', 0, 'Sem indicação de anticoagulação'],
    ['cha2ds2', 1, 'Considerar anticoagulação (preferir em homens)', 'cuidado'],
    ['cha2ds2', 2, 'Anticoagulação indicada', 'alerta'],
    ['wells-tep', 1.5, 'Baixa probabilidade — D-dímero'],
    ['wells-tep', 2, 'Moderada — D-dímero ou angio-TC', 'cuidado'],
    ['wells-tep', 6, 'Moderada — D-dímero ou angio-TC', 'cuidado'],
    ['wells-tep', 6.5, 'Alta — angio-TC direta', 'alerta'],
    ['wells-tvp', 0, 'Baixa probabilidade'],
    ['wells-tvp', 1, 'Moderada — D-dímero', 'cuidado'],
    ['wells-tvp', 2, 'Moderada — D-dímero', 'cuidado'],
    ['wells-tvp', 3, 'Alta — USG Doppler', 'alerta'],
    ['qsofa', 1, 'Baixo risco'],
    ['qsofa', 2, 'Alto risco — investigar sepse e considerar UTI', 'alerta'],
    ['alvarado', 3, 'Baixa probabilidade — alta com orientações'],
    ['alvarado', 4, 'Moderada — observação e reexame', 'cuidado'],
    ['alvarado', 6, 'Moderada — observação e reexame', 'cuidado'],
    ['alvarado', 7, 'Alta probabilidade — avaliação cirúrgica imediata', 'alerta'],
    ['news2', 4, 'Baixo risco'],
    ['news2', 5, 'Médio risco — avaliação urgente', 'cuidado'],
    ['news2', 6, 'Médio risco — avaliação urgente', 'cuidado'],
    ['news2', 7, 'Alto risco — emergência clínica, UTI', 'alerta'],
    ['curb65', 1, 'Tratamento ambulatorial'],
    ['curb65', 2, 'Internação curta ou ambulatório supervisionado', 'cuidado'],
    ['curb65', 3, 'Internação. ≥4: considerar UTI', 'alerta'],
    ['glasgow', 8, 'TCE grave — IOT', 'alerta'],
    ['glasgow', 9, 'TCE moderado', 'cuidado'],
    ['glasgow', 12, 'TCE moderado', 'cuidado'],
    ['glasgow', 13, 'TCE leve'],
    ['hasbled', 2, 'Risco baixo/moderado'],
    ['hasbled', 3, 'Alto risco de sangramento — cautela + controle dos fatores modificáveis', 'alerta'],
    ['childpugh', 6, 'Child A — cirrose compensada (sobrevida 95% em 1 ano)'],
    ['childpugh', 7, 'Child B — cirrose moderada (sobrevida 80% em 1 ano)', 'cuidado'],
    ['childpugh', 9, 'Child B — cirrose moderada (sobrevida 80% em 1 ano)', 'cuidado'],
    ['childpugh', 10, 'Child C — cirrose descompensada (sobrevida 45% em 1 ano)', 'alerta'],
    ['ranson', 2, 'Pancreatite leve (mortalidade <5%)'],
    ['ranson', 3, 'Pancreatite moderada — UTI', 'cuidado'],
    ['ranson', 4, 'Pancreatite moderada — UTI', 'cuidado'],
    ['ranson', 5, 'Pancreatite grave — UTI, mortalidade alta', 'alerta'],
    ['ciwa', 9, 'Leve — observação, hidratação, tiamina'],
    ['ciwa', 10, 'Moderada — BZD (Diazepam 10 mg VO 6/6h)', 'cuidado'],
    ['ciwa', 19, 'Moderada — BZD (Diazepam 10 mg VO 6/6h)', 'cuidado'],
    ['ciwa', 20, 'Grave — BZD IV + UTI (risco de delirium tremens)', 'alerta'],
    ['rockall', 2, 'Baixo risco (alta precoce possível)'],
    ['rockall', 3, 'Risco moderado', 'cuidado'],
    ['rockall', 4, 'Risco moderado', 'cuidado'],
    ['rockall', 5, 'Alto risco de ressangramento e morte', 'alerta'],
  ]

  it.each(bands)('%s com %d pontos: %s', (id, total, text, tone) => {
    const verdict = score(id).interpret(total, [])
    expect(verdict).toEqual(tone ? { text, tone } : { text })
  })

  it('NEWS2 com total 5 ou mais ignora o aviso do parâmetro isolado', () => {
    expect(score('news2').interpret(5, [3, 2])).toEqual({ text: 'Médio risco — avaliação urgente', tone: 'cuidado' })
  })
})
