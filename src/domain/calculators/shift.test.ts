import { describe, expect, it } from 'vitest'
import { splitShift } from './shift'

const names = { first: '', second: '' }

describe('divisão de plantão', () => {
  it('19h às 7h do dia seguinte', () => {
    expect(splitShift({ start: '19:00', end: '07:00', ...names })).toEqual({
      kind: 'done',
      lines: [{ text: 'Pessoa 1: 19:00 → 01:00' }, { text: 'Pessoa 2: 01:00 → 07:00' }],
      note: 'Duração total: 12h | Cada um: 6h',
    })
  })

  it('minutos quebrados e nomes', () => {
    expect(splitShift({ start: '19:00', end: '07:30', first: ' Ana ', second: 'Rui' })).toEqual({
      kind: 'done',
      lines: [{ text: 'Ana: 19:00 → 01:15' }, { text: 'Rui: 01:15 → 07:30' }],
      note: 'Duração total: 12h30min | Cada um: 6h15min',
    })
  })

  it('mesmo horário de início e fim vale 24 horas', () => {
    expect(splitShift({ start: '07:00', end: '07:00', ...names })).toMatchObject({
      lines: [{ text: 'Pessoa 1: 07:00 → 19:00' }, {}],
    })
  })

  it('sem horário, pede para preencher', () => {
    expect(splitShift({ start: '', end: '07:00', ...names })).toEqual({ kind: 'message', text: 'Preencha os horários' })
  })
})
