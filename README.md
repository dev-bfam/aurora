# Aurora

App de consulta para plantão médico: receitas, condutas, cálculos e documentos, no celular
e no computador, também sem internet.

## Onde estamos

- **Fase:** etapa 1 de 3, o app com todo o conteúdo do MedDeck, só para leitura e
  funcionando sem internet.
- **Último passo (2026-12-12):** as 19 calculadoras do original estão no ar, cada uma
  com teste que fixa o resultado. Elas se somam às 171 receitas (Minhas 83, Adulto 41,
  Pediatria 47), que já tinham:
  - busca que ignora acento;
  - dose de pediatria pelo peso;
  - cópia no formato do original.
- **Próximo passo:** o Bruno decide a ordem:
  - o editor de receitas (etapa 2), para a usuária já poder mudar e criar receitas;
  - ou o que falta da etapa 1: escores, prescrição hospitalar, atestado e impressão.
- **Pendências:**
  - **Urgente:** confirmar a concentração da alfentanila na IOT. Pode haver um erro de
    dez vezes no volume, herdado do original: depende da usuária.
  - Revisar as listas de [docs/levantamento.md](docs/levantamento.md): depende da
    usuária.
    - 6 receitas de pediatria em que o teto do cálculo difere da nota;
    - 7 pontos das calculadoras.
  - Criar a chave de escrita da etapa 3: depende do Bruno, quando a etapa 3 começar.
  - Apagar `scripts/migrate-from-meddeck.mjs` e a dependência `json5` quando a
    migração do original terminar. Eles só servem para trazer os dados.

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
