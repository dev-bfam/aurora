# Aurora

App de consulta para plantão médico: receitas, condutas, cálculos e documentos, no celular
e no computador, também sem internet.

## Onde estamos

- **Fase:** etapa 1 de 3 concluída: o app com todo o conteúdo do MedDeck, só para leitura
  e funcionando sem internet. A etapa 2 é o editor.
- **Último passo (2026-12-12):** o app abre na tela Plantão, na ordem de trabalho da
  usuária: exame físico (textos prontos e o gerador "Cirurgia"), conduta e receitas, com
  as categorias em botões e cada receita abrindo no lugar (D17). Nada de paciente é
  guardado (D18). Os botões ganharam as cores do original, em pastel (D19). As receitas
  pediátricas das Minhas refazem a dose pelo peso, e o GECA e o IVAS pediátricos têm o
  botão de troca de remédio (D20). A aba Documentos tem o atestado, e a aba Mais, o
  perfil do médico e o tema (D21). As receitas se imprimem com atestado junto e se
  editam antes de copiar (D22), e a prescrição hospitalar está em Documentos (D23). Por
  fim, entraram os favoritos, a busca de medicação no app e nos sites de consulta, e os
  atalhos de teclado (D24). A "prescrição combinada" ficou de fora, porque no original
  ela nunca chega à tela (D25). Antes, no mesmo dia, entraram os 13 escores e a cor das
  categorias (D15, D16). Tudo se soma às 19 calculadoras e às 171 receitas (Minhas 83,
  Adulto 41, Pediatria 47), que já tinham:
  - busca que ignora acento;
  - dose de pediatria pelo peso;
  - cópia no formato do original.
- **Próximo passo:** o editor (etapa 2): editar e criar receitas, os modelos de
  anamnese e de conduta, os itens salvos da prescrição hospitalar e a ordem das
  categorias e dos escores.
- **Pendências:**
  - **Urgente:** confirmar a concentração da alfentanila na IOT. Pode haver um erro de
    dez vezes no volume, herdado do original: depende da usuária.
  - Revisar as listas de [docs/levantamento.md](docs/levantamento.md): depende da
    usuária.
    - 6 receitas de pediatria em que o teto do cálculo difere da nota;
    - 7 pontos das calculadoras;
    - 9 pontos dos escores e 5 dúvidas herdadas do original;
    - 5 pontos do exame físico;
    - 12 pontos da dose das Minhas pelo peso, um deles para conferir com urgência (o
      Bactrim de 400 + 80 mg/5 ml);
    - os rótulos novos de cada parte, para aprovar.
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
