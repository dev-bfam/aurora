import { describe, expect, it } from 'vitest'
import { admissionLines, drip, emptyAdmission, FREE_DIET, PROTOCOLS } from './admission'

const NURSING_DEFAULT =
  'Cuidados de enfermagem: SSVV 6/6h; Controle de débito hídrico; Decúbito elevado 30°; Acesso venoso pérvio; ' +
  'Avisar médico se: FC>100, FR>20, SpO2<94%, PA<90x60 ou febre'

describe('prescrição hospitalar', () => {
  it('o formulário vazio já sai com a dieta, a dipirona, a bromoprida e os cuidados do original', () => {
    expect(admissionLines(emptyAdmission())).toEqual([
      'Dieta geral',
      'Dipirona 1 amp (2g) + SF 100ml EV — 6/6h SN (dor/febre)',
      'Bromoprida 1 amp + SF 100ml EV — 8/8h SN (náuseas)',
      NURSING_DEFAULT,
    ])
  })

  it('hidratação: gotejo a 20 gotas por ml, repetição e aditivos na ordem do original', () => {
    const lines = admissionLines({
      ...emptyAdmission(),
      volume: '500',
      hours: '6',
      repeat: '8/8h',
      additives: ['MgSO4 10% 10ml', 'KCl 19,1% 10ml'],
    })
    expect(lines[1]).toBe('SF 0,9% 500ml EV — 6h (28 gts/min | 83 ml/h) — 8/8h + KCl 19,1% 10ml + MgSO4 10% 10ml')
  })

  it('sem volume ou sem tempo, a hidratação não entra', () => {
    expect(drip('500', '')).toBeNull()
    expect(drip('', '6')).toBeNull()
    expect(admissionLines({ ...emptyAdmission(), volume: '500' })).toHaveLength(4)
  })

  it('dieta livre: entra o texto digitado, e nada se estiver vazio', () => {
    expect(admissionLines({ ...emptyAdmission(), diet: FREE_DIET, freeDiet: ' Dieta branda ' })[0]).toBe('Dieta branda')
    expect(admissionLines({ ...emptyAdmission(), diet: FREE_DIET })[0]).toBe(
      'Dipirona 1 amp (2g) + SF 100ml EV — 6/6h SN (dor/febre)',
    )
  })

  it('dextro e insulina numa linha só, pulando faixa em branco', () => {
    const insulin = [...PROTOCOLS.intensivo.rows.slice(0, 2), { range: '', dose: '' }]
    const line = admissionLines({ ...emptyAdmission(), glucose: true, protocol: 'intensivo', insulin })[3]
    expect(line).toBe(
      'Dextro capilar 4/4h + Insulina Regular SC (Intensivo): ' +
        '< 70 mg/dL: HIPOGLICEMIA — Glicose 50% 40ml EV + Avisar médico imediato | 70-110 mg/dL: Sem insulina',
    )
  })

  it('exames na ordem da lista, os digitados depois, e itens vazios não entram', () => {
    const lines = admissionLines({
      ...emptyAdmission(),
      labs: ['PCR quantitativo', 'Hemograma completo'],
      labExtras: ['Ferritina', '  '],
      imaging: ['ECG de 12 derivações'],
      antibiotics: ['Ceftriaxona 2g + SF 250ml EV 1x/dia', ''],
      extras: ['AAS 100mg VO 1x/dia'],
    })
    expect(lines.slice(3)).toEqual([
      'Ceftriaxona 2g + SF 250ml EV 1x/dia',
      NURSING_DEFAULT,
      'Exames laboratoriais: Hemograma completo | PCR quantitativo | Ferritina',
      'Exames de imagem: ECG de 12 derivações',
      'AAS 100mg VO 1x/dia',
    ])
  })

  it('remédio principal desmarcado não entra', () => {
    const mainMeds = emptyAdmission().mainMeds.map((m) => ({ ...m, on: false }))
    expect(admissionLines({ ...emptyAdmission(), mainMeds })).toEqual(['Dieta geral', NURSING_DEFAULT])
  })
})

describe('correções da revisão', () => {
  it('tempo com vírgula dá o gotejo certo, e o texto sai limpo', () => {
    expect(drip('500', '1,5')).toEqual({ dropsPerMin: 111, mlPerHour: 333 })
    const lines = admissionLines({ ...emptyAdmission(), volume: ' 500 ', hours: '1,5', repeat: '' })
    expect(lines[1]).toBe('SF 0,9% 500ml EV — 1,5h (111 gts/min | 333 ml/h)')
  })

  it('volume ou tempo que não é número não gera hidratação', () => {
    expect(drip('500ml', '6')).toBeNull()
    expect(drip('500', '6h')).toBeNull()
    expect(drip('1e3', '6')).toBeNull()
  })

  it('remédio principal marcado só com espaços não vira linha em branco', () => {
    const a = emptyAdmission()
    const mainMeds = a.mainMeds.map((m, i) => (i === 0 ? { ...m, text: '   ' } : m))
    expect(admissionLines({ ...a, mainMeds }).some((line) => !line.trim())).toBe(false)
  })
})

describe('volume escrito com ponto de milhar', () => {
  it('"1.000" é mil ml, e a conta que dá zero não vai para a folha', () => {
    expect(drip('1.000', '8')).toEqual({ dropsPerMin: 42, mlPerHour: 125 })
    expect(drip('1', '8')).toBeNull()
  })
})
