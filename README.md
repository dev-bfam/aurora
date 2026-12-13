# Aurora

App de consulta para plantão médico: receitas, condutas, cálculos e documentos, no celular
e no computador, também sem internet.

## Onde estamos

- **Fase:** as 3 etapas concluídas. A etapa 1 trouxe todo o conteúdo do MedDeck, só para
  leitura e funcionando sem internet; a etapa 2, o editor no aparelho; a etapa 3, a
  sincronização entre aparelhos.
- **Último passo (2026-12-13):** a cor de destaque virou rosa (D31), escolhida e aprovada
  pela usuária: rosa claro no tema escuro, rosa forte no claro (rosa claro sobre fundo claro
  não se lê), e os botões principais em véu rosa, "quase transparente". O tema claro passou
  do branco para quase-branco; a impressão continua em papel branco. A bateria de telas agora
  também mede o contraste de cada texto contra o fundo real atrás dele.
  Antes, no mesmo dia, Plantão e Receitas passaram a usar a largura da tela no
  computador (D30), a pedido da usuária: Exame físico e Conduta lado a lado, categorias em
  fileiras compactas e receitas em colunas. Com o zoom de 67% dela, num monitor de 1366 px, o
  Plantão cai de cerca de 7 telas de rolagem para pouco mais de 2. O celular não mudou.
  Em seguida, corrigido um defeito antigo que a revisão achou: em Favoritos, ao tirar uma
  estrela, o cursor do teclado podia cair no botão de troca de remédio de uma receita aberta,
  e não na estrela seguinte.
  Antes, uma regra de segurança na página (D29). Em segundo plano, o
  app só se conecta com ele mesmo e com o repositório de dados, e só roda o código dele. Isso
  estreita os caminhos por onde a chave da sincronização sairia, mas não fecha todos: a
  decisão diz quais ficam. Antes, a sincronização (D28). Com uma chave em cada aparelho, o que
  muda num chega aos outros por um repositório privado no GitHub (aurora-dados): receitas e
  modelos, favoritas, itens salvos, ordem e perfil. Vai sozinha ao abrir o app, alguns
  segundos depois de cada mudança e quando a internet volta; em Mais, "Sincronização"
  mostra a última vez e o que chegou de outro aparelho, com os números quando uma dose da
  pediatria mudou muito. Como criar e renovar a chave: [docs/operacao.md](docs/operacao.md).
  Uma revisão independente achou 11 pontos, dois graves (uma mudança feita durante o envio se
  perdia, e uma data no futuro desfazia para sempre a correção de uma receita); uma segunda,
  só das correções, achou mais 9 (o principal: o aviso de dose se perdia quando o envio
  falhava logo depois de receber). Todos foram corrigidos, cada um com o teste que mostrava
  a falha.
  Antes, a segunda parte do editor (D27). Os modelos de exame físico
  e de conduta mudam, nascem e são apagados na tela Plantão; a receita editada para copiar
  pode virar receita nova em Minhas; a prescrição hospitalar guarda antibióticos e itens
  adicionais para as próximas ("Meus salvos"); e em Mais, "Ordem", ela arruma categorias,
  modelos, calculadoras e escores com "Subir" e "Descer". A cópia em arquivo leva tudo isso.
  Uma revisão independente achou 9 pontos, dois graves (o formulário de um modelo passava
  para o seguinte, e a receita salva como nova podia levar a dose calculada para uma
  criança); todos foram corrigidos e conferidos.
  Antes ainda, a primeira parte do editor (D26): em cada receita aberta, "Alterar", "Histórico",
  "Voltar ao original" e "Apagar", com "Desfazer"; em cada lista,
  "+ Nova receita"; a dose da pediatria mostra a conta para 10 kg e pede confirmação quando
  muda cinco vezes ou mais, fica em branco ou troca de unidade. Em Mais, "Suas edições",
  com as apagadas para restaurar e a cópia em arquivo para guardar ou levar a outro
  aparelho. Uma revisão independente achou 14 pontos, três deles de dose; todos foram
  corrigidos, cada um com o teste que mostrava a falha.
  A etapa 1 (D13 a D25) trouxe as 171 receitas (Minhas 83, Adulto 41, Pediatria 47), as
  19 calculadoras, os 13 escores, a tela Plantão, os documentos, os favoritos, a busca de
  medicação e os atalhos.
- **Próximo passo:** o Bruno criar a chave de cada aparelho e ligar a sincronização
  ([docs/operacao.md](docs/operacao.md)); depois, as revisões da usuária abaixo.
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
  - Criar a chave de cada aparelho e ligar a sincronização: depende do Bruno. Renovar todo
    ano (a chave vale 365 dias).
  - Apagar `scripts/migrate-from-meddeck.mjs` e a dependência `json5` quando a
    migração do original terminar. Eles só servem para trazer os dados.

As três etapas e o porquê de cada escolha estão em [docs/decisoes.md](docs/decisoes.md).
Como usar, instalar no celular e sincronizar: [docs/uso.md](docs/uso.md). Para quem cuida do app
(chave da sincronização): [docs/operacao.md](docs/operacao.md).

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
