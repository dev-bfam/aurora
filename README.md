# Aurora

App de consulta para plantão médico: receitas, condutas, cálculos e documentos, no celular
e no computador, também sem internet.

## Onde estamos

- **Fase:** etapa 2 de 3 concluída: o editor no aparelho. A etapa 1 (todo o conteúdo do
  MedDeck, só para leitura e funcionando sem internet) também. Falta a etapa 3, a
  sincronização entre aparelhos.
- **Último passo (2026-12-12):** a segunda parte do editor (D27). Os modelos de exame físico
  e de conduta mudam, nascem e são apagados na tela Plantão; a receita editada para copiar
  pode virar receita nova em Minhas; a prescrição hospitalar guarda antibióticos e itens
  adicionais para as próximas ("Meus salvos"); e em Mais, "Ordem", ela arruma categorias,
  modelos, calculadoras e escores com "Subir" e "Descer". A cópia em arquivo leva tudo isso.
  Uma revisão independente achou 9 pontos, dois graves (o formulário de um modelo passava
  para o seguinte, e a receita salva como nova podia levar a dose calculada para uma
  criança); todos foram corrigidos e conferidos.
  Antes, a primeira parte do editor (D26): em cada receita aberta, "Alterar", "Histórico",
  "Voltar ao original" e "Apagar", com "Desfazer"; em cada lista,
  "+ Nova receita"; a dose da pediatria mostra a conta para 10 kg e pede confirmação quando
  muda cinco vezes ou mais, fica em branco ou troca de unidade. Em Mais, "Suas edições",
  com as apagadas para restaurar e a cópia em arquivo para guardar ou levar a outro
  aparelho. Uma revisão independente achou 14 pontos, três deles de dose; todos foram
  corrigidos, cada um com o teste que mostrava a falha.
  A etapa 1 (D13 a D25) trouxe as 171 receitas (Minhas 83, Adulto 41, Pediatria 47), as
  19 calculadoras, os 13 escores, a tela Plantão, os documentos, os favoritos, a busca de
  medicação e os atalhos.
- **Próximo passo:** a etapa 3, sincronizar as edições entre celular e computador pelo
  GitHub. Começa quando o Bruno criar a chave de escrita.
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
  - Decidir as duas ideias sobre o editor (ela criar cálculos; texto mais bonito), com a
    recomendação em D26: depende do Bruno.
  - Antes de publicar outro site na conta dev-bfam do GitHub Pages, mudar o Aurora para um
    domínio próprio: o endereço é o mesmo para todos, e um outro site poderia mexer nas
    edições guardadas (D26). Depende do Bruno.
  - Criar a chave de escrita da etapa 3: depende do Bruno, quando a etapa 3 começar.
  - Apagar `scripts/migrate-from-meddeck.mjs` e a dependência `json5` quando a
    migração do original terminar. Eles só servem para trazer os dados.

As três etapas e o porquê de cada escolha estão em [docs/decisoes.md](docs/decisoes.md).
Como usar, instalar no celular e levar as alterações para outro aparelho: [docs/uso.md](docs/uso.md).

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
