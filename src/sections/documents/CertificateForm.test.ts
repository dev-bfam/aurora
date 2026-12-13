import { describe, expect, it } from 'vitest'
import { emptyCertificate, refreshStart } from './CertificateForm'

describe('data de início do atestado ao voltar para a tela', () => {
  it('rascunho intocado de outro dia passa para hoje', () => {
    expect(refreshStart(emptyCertificate('2026-12-11'), '2026-12-12')?.start).toBe('2026-12-12')
  })

  it('data escolhida pela médica fica, mesmo com o resto vazio', () => {
    const chosen = { ...emptyCertificate('2026-12-12'), start: '2026-12-10' }
    expect(refreshStart(chosen, '2026-12-13')).toBeNull()
  })

  it('rascunho já preenchido não muda', () => {
    expect(refreshStart({ ...emptyCertificate('2026-12-11'), name: 'X' }, '2026-12-12')).toBeNull()
  })
})
