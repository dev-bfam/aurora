# Aurora

App de consulta para plantão médico: receitas, condutas, cálculos e documentos, no celular
e no computador, também sem internet.

## Onde estamos

- **Fase:** etapa 1 de 3, o app com todo o conteúdo do MedDeck, só para leitura e
  funcionando sem internet.
- **Último passo (2026-12-12):** foi publicado o esqueleto. Ele já tem o visual
  aprovado, a navegação entre as cinco seções, o funcionamento sem internet, a
  publicação automática e os testes.
- **Próximo passo:** migrar as receitas (adulto e pediatria) e as condutas do original
  para arquivos de dados, com a tela de busca e a tela de cada item.
- **Pendências:**
  - Revisar o conteúdo migrado: depende da usuária, à medida que cada parte for ao ar.
  - Criar a chave de escrita da etapa 3: depende do Bruno, quando a etapa 3 começar.

As três etapas e o porquê de cada escolha estão em [docs/decisoes.md](docs/decisoes.md).
O que falta migrar do original está em [docs/levantamento.md](docs/levantamento.md).

## Aviso

O Aurora é uma ferramenta de apoio e não substitui o julgamento clínico. Doses e condutas
devem ser conferidas por quem prescreve.

O conteúdo clínico vem do MedDeck (github.com/igorsregatieri-collab/plantao), usado com
autorização do autor, e não está licenciado para reuso. Nenhum dado de paciente entra
neste repositório: ele fica só no aparelho de quem usa.

## Como rodar

Precisa do Node.js 26 ou mais novo.

```
npm install
npm run dev       # abre em http://localhost:5173/aurora/
npm test          # roda os testes
npm run build     # confere os tipos e monta a versão de produção em dist/
```

## Publicação

Todo envio para o ramo `main` roda os testes, monta o app e publica no GitHub Pages
(`.github/workflows/publicar.yml`). Se um teste falhar, nada é publicado e a versão
anterior continua no ar.

O app instalado no celular se atualiza sozinho na próxima vez que abrir com internet.
