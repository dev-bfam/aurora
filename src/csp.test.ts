import { describe, expect, it } from 'vitest'
import { CONTENT_SECURITY_POLICY } from './csp'

const directives = Object.fromEntries(
  CONTENT_SECURITY_POLICY.split(';')
    .map((d) => d.trim().split(/\s+/))
    .map(([name, ...values]) => [name, values]),
)

describe('política de segurança da página', () => {
  // Qualquer mudança aqui afrouxa ou aperta uma saída da página: tem de ser de propósito (D29).
  it('é exatamente esta: conexão só com o app e com o repositório de dados, nada mais', () => {
    expect(directives).toEqual({
      'default-src': ["'self'"],
      'connect-src': ["'self'", 'https://api.github.com/repos/dev-bfam/aurora-dados', 'https://api.github.com/repos/dev-bfam/aurora-dados/'],
      'object-src': ["'none'"],
      'base-uri': ["'none'"],
      'form-action': ["'none'"],
    })
  })
})
