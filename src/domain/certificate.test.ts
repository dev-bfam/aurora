import { describe, expect, it } from 'vitest'
import { EMPTY_PROFILE, loadProfile, saveProfile } from '../lib/profile'
import { loadTheme } from '../lib/theme'
import { certificateText, cidCode, CIDS, dateInputValue, parseDateInput, parseDays, suggestedCid } from './certificate'

const base = { name: 'Paciente Teste', cpf: '', days: 1, cid: '', note: '', start: new Date(2026, 11, 12) }

describe('atestado', () => {
  it('um dia: só a data de início, com a frase do original', () => {
    expect(certificateText(base).body.join('')).toBe(
      'esteve sob meus cuidados médicos e necessita de 1 dia(s) de afastamento, a partir de 12/12/2026.',
    )
  })

  it('os dias ficam separados, porque saem em negrito na folha, como no original', () => {
    expect(certificateText({ ...base, days: 3 }).body[1]).toBe('3 dia(s)')
  })

  it('mais de um dia: conta o dia de início, e atravessa o fim do mês e do ano', () => {
    expect(certificateText({ ...base, days: 3 }).body.join('')).toContain('a partir de 12/12/2026 a 14/12/2026.')
    expect(certificateText({ ...base, days: 21 }).body.join('')).toContain('a partir de 12/12/2026 a 01/01/2027.')
  })

  it('sem nome, deixa a linha para escrever à mão', () => {
    expect(certificateText({ ...base, name: '   ' }).name).toMatch(/^_{20,}$/)
  })

  it('CID escolhido da lista sai só com o código, como no original', () => {
    const j00 = CIDS.find((c) => c.code === 'J00')
    expect(j00).toBeDefined()
    expect(cidCode(`J00 — ${j00?.name}`)).toBe('J00')
    expect(cidCode(' J06.9 ')).toBe('J06.9')
  })

  it('dias: inteiro de 1 a 365', () => {
    expect(parseDays('2')).toBe(2)
    for (const bad of ['', '0', '-1', '1.5', 'dois', '366', '1e1', '0x10', '1 0']) expect(parseDays(bad)).toBeNull()
  })

  it('a data do campo é lida no fuso local, sem voltar um dia', () => {
    const date = parseDateInput('2026-03-01')
    expect(date && dateInputValue(date)).toBe('2026-03-01')
    expect(parseDateInput('01/03/2026')).toBeNull()
  })

  it('recusa ano fora do razoável e dia que não existe, em vez de imprimir outra data', () => {
    expect(parseDateInput('0026-12-12')).toBeNull()
    expect(parseDateInput('1999-12-31')).toBeNull()
    expect(parseDateInput('2026-02-31')).toBeNull()
    expect(parseDateInput('2000-01-01')).not.toBeNull()
  })

  it('a lista de CID tem os 322 códigos do original, sem repetir', () => {
    expect(CIDS).toHaveLength(322)
    expect(new Set(CIDS.map((c) => c.code)).size).toBe(322)
  })
})

describe('perfil do médico', () => {
  it('perfil ausente ou estragado vira o perfil vazio, sem quebrar', () => {
    expect(loadProfile({ getItem: () => null })).toEqual(EMPTY_PROFILE)
    expect(loadProfile({ getItem: () => '{nao e json' })).toEqual(EMPTY_PROFILE)
  })

  it('só aceita texto, e corta o que for longo demais', () => {
    const raw = JSON.stringify({ name: 'x'.repeat(500), crm: 42, city: null, header: 'UPA' })
    const p = loadProfile({ getItem: () => raw })
    expect(p.name).toHaveLength(160)
    expect(p).toMatchObject({ crm: '', city: '', header: 'UPA' })
  })
})

describe('CID sugerido ao imprimir uma receita (CID_MAP do original)', () => {
  it('usa o CID da própria receita quando ela tem um', () => {
    expect(suggestedCid('IVAS', 'J01.9')).toBe('J01.9')
  })

  it('sem CID na receita, usa o da categoria, sem diferenciar maiúsculas', () => {
    expect(suggestedCid('IVAS')).toBe('J06.9')
    expect(suggestedCid('Gestante')).toBe('Z34')
    expect(suggestedCid('COLICA NEFRETICA')).toBe('N23')
  })

  it('categoria fora do mapa fica sem CID', () => {
    expect(suggestedCid('DIVERSOS')).toBe('')
  })
})

describe('aparelho que recusa guardar dados', () => {
  const refuses = {
    getItem: () => {
      throw new Error('bloqueado')
    },
    setItem: () => {
      throw new Error('bloqueado')
    },
  }

  it('perfil e tema voltam ao padrão, e salvar não derruba o app', () => {
    expect(loadProfile(refuses)).toEqual(EMPTY_PROFILE)
    expect(loadTheme(refuses)).toBe('escuro')
    expect(() => saveProfile(EMPTY_PROFILE, refuses)).not.toThrow()
  })

  it('sem armazenamento nenhum no aparelho, também segue', () => {
    expect(loadProfile()).toEqual(EMPTY_PROFILE)
    expect(loadTheme()).toBe('escuro')
  })
})
