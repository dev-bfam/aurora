export const DATA_REPO = 'https://api.github.com/repos/dev-bfam/aurora-dados'

// Regra do navegador para esta página (D29). Conexão em segundo plano só sai para o próprio app
// e para o repositório de dados: nem para outra parte do GitHub, onde um script estranho poderia
// guardar a chave da sincronização numa conta dele. Afrouxar qualquer linha reabre esse caminho.
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  `connect-src 'self' ${DATA_REPO} ${DATA_REPO}/`,
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ')
