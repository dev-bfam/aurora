import { describe, expect, it } from 'vitest'
import { fixed, parsePositive, plain } from './numbers'

describe('números digitados e mostrados', () => {
  it('aceita vírgula ou ponto e só valor positivo', () => {
    expect(parsePositive(' 7,35 ')).toBe(7.35)
    expect(parsePositive('0.1')).toBe(0.1)
    for (const bad of ['', '0', '-1', 'abc', '0x10', '1e3', '.5', '1,2,3']) expect(parsePositive(bad)).toBeNull()
  })

  it('mostra com vírgula, sem separar milhar', () => {
    expect(fixed(5600, 0)).toBe('5600')
    expect(fixed(5.25, 1)).toBe('5,3')
    expect(plain(12.3456)).toBe('12,3456')
  })
})
