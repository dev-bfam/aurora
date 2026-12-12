import { describe, expect, it } from 'vitest'
import { type Exam, examText, markFinding, markGrade, normalExam } from './physicalExam'

function exam(change: (e: Exam) => void): string {
  const e = normalExam()
  change(e)
  return examText(e)
}

describe('exame físico', () => {
  it('sem mexer, gera o exame normal do original, com um ponto só no fim do abdome', () => {
    expect(examText(normalExam())).toBe(
      [
        'BEG, CORADO(A), HIDRATADO(A), AFEBRIL, ANICTÉRICO(A), ACIANÓTICO(A), LOTE.',
        'ACV: BRNF EM 2 TEMPOS, S/ SOPROS.',
        'AR: MV+ FISIOLÓGICOS BILATERALMENTE, S/ RA. EUPNEICO(A).',
        'ABD: ABDOME PLANO E SIMÉTRICO, RHA PRESENTES E NORMOATIVOS, FLÁCIDO E INDOLOR À PALPAÇÃO SUPERFICIAL, INDOLOR À PALPAÇÃO PROFUNDA, SEM VISCEROMEGALIAS, DB NEGATIVO, MURPHY NEGATIVO, GIORDANO NEGATIVO, BLUMBERG NEGATIVO, ROVSING NEGATIVO, PSOAS NEGATIVO.',
        'EXT: BEM PERFUNDIDOS, S/ EDEMAS, PULSOS SIMÉTRICOS.',
        'NEURO: PUPILAS PIRF, SEM DÉFICITS FOCAIS, GLASGOW 15.',
      ].join('\n'),
    )
  })

  it('achado alterado sai com as cruzes escolhidas, e o texto bate com o botão', () => {
    const text = exam((e) => {
      e.toggles.coloracao = { normal: false, grade: 2 }
      e.toggles.ictericia = { normal: false, grade: 0 }
      e.toggles.cianose = { normal: false, grade: 3 }
      e.toggles.temperatura = { normal: false, grade: 0 }
      e.toggles.consciencia = { normal: false, grade: 0 }
    })
    expect(text.split('\n')[0]).toBe('BEG, DESCORADO(A) ++/4, HIDRATADO(A), FEBRIL, ICTÉRICO(A), CIANÓTICO(A) +++/4, DESORIENTADO(A).')
  })

  it('cruzes acima do máximo daquele achado não saem', () => {
    expect(exam((e) => (e.toggles.cianose = { normal: false, grade: 4 })).split('\n')[0]).toContain('CIANÓTICO(A),')
  })

  it('sinais vitais preenchidos entram numa linha própria, na ordem do original', () => {
    const text = exam((e) => {
      e.vitals.temp = ' 38,2 '
      e.vitals.pa = '120x80'
      e.vitals.spo2 = '97'
    })
    expect(text.split('\n')[1]).toBe('PA: 120x80mmHg | SpO2: 97% | T: 38,2°C.')
  })

  it('abdome com dor localizada, sinal positivo e edema', () => {
    const text = exam((e) => {
      e.choices.superficial = 2
      e.quadrants = ['FID', 'HIPOGÁSTRIO']
      e.signs.blumberg = true
      e.toggles.mmii = { normal: false, grade: 2 }
      e.choices.glasgow = 4
      e.choices.pupilas = 1
    })
    expect(text).toContain('TENSO E DOLOROSO À PALPAÇÃO SUPERFICIAL, INDOLOR À PALPAÇÃO PROFUNDA, DOR EM: FID, HIPOGÁSTRIO, SEM VISCEROMEGALIAS')
    expect(text).toContain('BLUMBERG POSITIVO')
    expect(text).toContain('EXT: EDEMA ++/4, PULSOS SIMÉTRICOS.')
    expect(text).toContain('NEURO: PUPILAS ANISOCÓRICAS, SEM DÉFICITS FOCAIS, GLASGOW ≤10.')
  })

  it('escolha fora da lista volta à primeira opção em vez de quebrar', () => {
    expect(exam((e) => (e.choices.acv = 9))).toContain('ACV: BRNF EM 2 TEMPOS, S/ SOPROS.')
  })
})

describe('toques no achado', () => {
  it('tocar de novo no achado alterado mantém as cruzes', () => {
    expect(markFinding({ normal: false, grade: 2 }, false)).toEqual({ normal: false, grade: 2 })
  })

  it('ir ao normal e voltar ao alterado mantém as cruzes, como no original', () => {
    expect(markFinding(markFinding({ normal: false, grade: 2 }, true), false)).toEqual({ normal: false, grade: 2 })
  })

  it('tocar de novo na mesma cruz desmarca', () => {
    expect(markGrade({ normal: false, grade: 3 }, 3)).toEqual({ normal: false, grade: 0 })
    expect(markGrade({ normal: false, grade: 3 }, 1)).toEqual({ normal: false, grade: 1 })
  })

  it('cada achado normal é um objeto próprio', () => {
    const e = normalExam()
    expect(e.toggles.coloracao).not.toBe(e.toggles.cianose)
  })
})
