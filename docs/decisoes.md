# Registro de decisões

Cada entrada: data, decisão, por quê, o que mais foi considerado, o que se perde, quem
aprovou. Nenhuma entrada é apagada; decisão revista ganha entrada nova apontando a antiga.

---

## D1 — Refazer como app novo, não adaptar o original

- **Data:** 2026-12-12. **Aprovou:** Bruno.
- **Decisão:** construir o Aurora do zero, usando o MedDeck só como fonte de conteúdo e
  de funcionalidades.
- **Por quê:** o original é um arquivo único de 9 mil linhas, com as receitas escritas
  dentro do código. O login dele tem as senhas no próprio código da página, e a
  sincronização com o Google Apps Script aceita gravação de qualquer pessoa em nome de
  qualquer usuário.
- **Considerado:** copiar o arquivo e ajustar o visual.
- **Perde-se:** a rapidez de começar já com tudo funcionando.

## D2 — Conteúdo clínico de origem

- **Data:** 2026-12-12. **Aprovou:** Bruno, com a usuária.
- **Decisão:** receitas, condutas, calculadoras e escores são copiados do MedDeck
  (github.com/igorsregatieri-collab/plantao). Segundo a usuária, o autor autorizou o uso.
  Depois ela revisa e edita.
- **Por quê:** é o conteúdo que a usuária já usa e confere.
- **Perde-se:** nada a mais. O repositório de origem não tem licença, então este conteúdo
  também não é oferecido aqui sob licença de reuso.

## D3 — Como a usuária edita: editor no próprio app, sincronizado pelo GitHub

**Alterada pela D28 em 2026-12-12:** o registro vai para o repositório privado
aurora-dados, e não para este.

- **Data:** 2026-12-12. **Aprovou:** Bruno.
- **Decisão:** o app tem o próprio editor. A edição grava primeiro no aparelho, e
  funciona sem internet. Com conexão, ela vira um registro (commit) neste repositório,
  e os outros aparelhos recebem. O histórico e o desfazer aparecem dentro do app.
  Construção em três etapas: só leitura, depois o editor local, depois a sincronização.
- **Considerado:**
  - Pages CMS: menos código. Mas a edição acontece em outro site, só com internet, e um
    serviço de terceiros ganha permissão de escrita no repositório onde estão as doses.
  - Edição só no aparelho: mais simples, mas o celular e o computador ficariam
    diferentes.
- **Perde-se:** é a opção com mais código para escrever e testar.

## D4 — Chave de escrita: da conta do Bruno, restrita a este repositório

**Alterada pela D28 em 2026-12-12:** a chave alcança só o repositório privado
aurora-dados, fica no aparelho sem PIN, e as gravações saem em nome do Bruno, com o nome
do aparelho.

- **Data:** 2026-12-12. **Aprovou:** Bruno.
- **Decisão:** a sincronização usa uma chave (fine-grained token) criada na conta do
  Bruno, com acesso só a este repositório e só ao conteúdo. O Bruno instala a chave nos
  aparelhos da usuária, e ela fica cifrada pelo PIN dela. Cada edição é registrada com a
  autoria da usuária, pelo e-mail privado (noreply) da conta GitHub dela. A senha da
  usuária nunca passa por ninguém.
- **Considerado:** a usuária gerar a chave na conta dela. Ela não vai usar o GitHub, e
  isso acrescentaria um passo sem ganho.
- **Perde-se:** renovar a chave quando ela expirar, e cancelá-la se um aparelho for
  perdido, fica a cargo do Bruno.

## D5 — Dados de pacientes ficam só no aparelho

**Substituída pela D18 em 2026-12-12:** não há mais histórico de pacientes.

- **Data:** 2026-12-12. **Aprovou:** Bruno.
- **Decisão:** o histórico de pacientes (receitas e atestados gerados, lista do plantão,
  acompanhamento entre plantões) é guardado só no aparelho. Fica cifrado por PIN e é
  apagado 7 dias depois da última anotação de cada paciente. Nunca vai para o GitHub nem
  para outro servidor.
- **Por quê:** o repositório é público, e dado de saúde é dado sensível pela LGPD. O
  prontuário oficial continua sendo o do hospital.
- **Perde-se:** o celular e o computador têm históricos separados.

## D6 — Tecnologia

- **Data:** 2026-12-12. **Aprovou:** Bruno.
- **Decisão:** React com TypeScript, montado pelo Vite, com estilos em Tailwind. É um app
  instalável que funciona sem internet (vite-plugin-pwa). Publicação no GitHub Pages pelo
  GitHub Actions, testes com Vitest.
- **Por quê:**
  - Quase tudo é interativo: cálculo de dose, montagem de receita, editor.
  - A tipagem segura as mudanças, e o cálculo de dose precisa de teste automático.
  - A publicação é gratuita e não exige servidor próprio.
- **Considerado:** Astro, que é melhor para conteúdo estático, mas aqui o conteúdo é
  quase todo interativo.
- **Perde-se:** o app carrega mais JavaScript do que um site estático carregaria.

## D7 — Visual

- **Data:** 2026-12-12. **Aprovou:** Bruno e a usuária, a partir da proposta publicada
  no mesmo dia.
- **Decisão:**
  - Tema escuro como padrão, com o claro como opção. A diretriz geral prefere o claro,
    mas o pedido da usuária ganha: ela enxerga melhor no escuro, e o plantão é de
    madrugada.
  - Cores: fundo grafite #121417. O acento verde-azulado #5ec4b6 (no claro, #0b6e66)
    vem do campo cirúrgico e marca só o que se toca. Amarelo e vermelho ficam
    reservados para cuidado e alerta.
  - Fonte: Atkinson Hyperlegible Next, nos pesos 400 e 600, servida pelo próprio app.
    Foi escolhida porque separa 1/l/I e 0/O, e numa receita essa troca vira erro de
    dose.
  - Corpo de 16 px no celular, canto de 4 px e alvo de toque de 44 px.
- **Considerado:** manter o neon do original. Recusado: neon, brilho, vidro e emoji são
  exatamente o que faz a tela parecer feita por IA.
- **Perde-se:** a identidade visual que o original já tinha.

## D8 — Nome

- **Data:** 2026-12-12. **Aprovou:** Bruno.
- **Decisão:** Aurora.
- **Considerado:** Cabeceira, Sereno, Farol, Alvorada, Bom plantão, Prontidão, Vigília,
  Beira-leito, Conduta.

## D9 — O que sai do original

- **Data:** 2026-12-12. **Aprovou:** Bruno.
- **Decisão:** sai a troca de usuários protegida por senha escrita no código, e sai o
  envio ao Google Apps Script. Só uma pessoa usa o app.
- **Perde-se:** o uso compartilhado por várias pessoas.

## D10 — Idioma e autoria

- **Data:** 2026-12-12. **Aprovou:** Bruno.
- **Decisão:**
  - O código é escrito em inglês e a interface em português.
  - Os registros no Git saem com o autor "Bruno Ferraz" e o e-mail privado (noreply) do
    GitHub, configurados só neste repositório.
- **Por quê:**
  - Código em inglês é lido em qualquer equipe.
  - O e-mail pessoal não aparece num repositório público.

## D11 — Dependências instaladas com duas semanas de atraso

- **Data:** 2026-12-12. **Aprovou:** Bruno.
- **Decisão:** os pacotes entram fixados numa versão exata que já existia havia pelo
  menos duas semanas (`npm install --before`). Exceção: correção de segurança entra
  na hora.
- **Por quê:** pacote adulterado costuma ser descoberto e retirado em poucos dias. Esperar
  tira o app da janela em que o ataque funciona.
- **Situação na instalação:** a crítica (`cross-spawn`) foi corrigida. Ficaram 4
  vulnerabilidades moderadas em `glob` e `minimatch`, que só existem dentro do
  `vite-plugin-pwa`. Elas só rodam na hora de montar o app, sobre os nossos próprios
  arquivos, e não vão para o aparelho: `npm audit --omit=dev` dá zero. A correção
  proposta pelo npm é voltar o `vite-plugin-pwa` para a versão 1, o que perde mais do que
  ganha. Rever quando sair a próxima versão dele.
- **Perde-se:** a correção de defeito que não seja de segurança chega duas semanas
  depois.

## D12 — Onde cada lista do original mora

**Em parte substituída pela D17 em 2026-12-12:** a seção Condutas saiu. Exame físico e
conduta ficam na tela Plantão, junto com as Minhas, e a aba Receitas abre em Adulto.

- **Data:** 2026-12-12. **Aprovou:** Bruno.
- **Decisão:**
  - A seção Receitas reúne três listas: Minhas, Adulto e Pediatria. Minhas vem primeiro,
    porque é a aba que o original abre.
  - A seção Condutas fica para o que se escreve no prontuário: modelos de anamnese, de
    exame físico e de conduta.
  - O peso digitado na pediatria vale tanto para a lista quanto para o detalhe.
- **Por quê:** no original, "Minhas" mistura textos prontos e receitas, e as condutas
  são modelos de texto do editor. Juntar as três listas de receitas deixa uma busca só
  para tudo o que se prescreve.
- **Perde-se:** as abas do original não aparecem uma a uma.

## D13 — Fidelidade ao original na etapa 1

- **Data:** 2026-12-12. **Aprovou:** Bruno.
- **Decisão:**
  - A conta da dose de pediatria e o formato dos textos copiados são os mesmos do
    MedDeck, conferidos por testes automáticos.
  - Diferenças intencionais:
    - o decimal sai com vírgula, e o milhar sai sem separador. "1.000 mg" seria lido
      como 1 mg por quem vem do MedDeck, onde o ponto era o decimal;
    - gotas sem concentração cadastrada não calculam, em vez de mostrar "Infinity";
    - um aviso aparece quando a dose foi limitada pelo teto;
    - as 15 entradas de Minhas no formato de adulto copiam pronto-socorro e receita
      para casa. No original, essas entradas copiavam a palavra "undefined".
  - Onde a nota de uma receita discorda do teto do cálculo, nada é alterado. O caso vai
    para a lista de revisão da usuária (levantamento).
- **Por quê:** ela já cola esses textos no sistema do hospital. E conteúdo clínico só
  muda pela mão de quem prescreve.
- **Perde-se:** até a revisão dela, o Aurora repete as inconsistências que o original já
  tem.

## D14 — Calculadoras: iguais ao original, menos onde a conta está errada

- **Data:** 2026-12-12. **Aprovou:** Bruno.
- **Decisão:**
  - As 19 calculadoras repetem as contas, as casas decimais e as faixas do MedDeck,
    inclusive a ordem de arredondamento. Um teste fixa cada resultado.
  - Onde o próprio original tem erro de conta, e não de conduta, o Aurora não repete o
    número errado:
    - MgSO₄ na asma: o volume mostrado era dez vezes menor que o da diluição escrita ao
      lado;
    - ânion gap estimado na gasometria: a conta dava ~92 para valores normais;
    - transfusão: por arredondamento do computador, uma diferença exata de 1 g/dL
      pedia 2 CH.

    Os três estão na lista de revisão da usuária (levantamento).
  - A concentração da alfentanila (55,4 mcg/mL) parece dez vezes menor que a da
    apresentação usual (0,5 mg/mL). Isso é conteúdo, então o número fica, mas o resultado
    traz um aviso para conferir a ampola. Ela decide o valor.
  - O campo "Via de adrenalina" da anafilaxia saiu, porque não mudava nada no resultado.
  - Travas novas, todas de digitação:
    - nenhuma conta sai enquanto houver um valor inválido na tela;
    - o peso vai de 1 a 100 kg nas calculadoras pediátricas (o limite que o original
      declarava no campo) e até 300 kg nas outras;
    - o pH vai de 6,5 a 8,0;
    - a FiO₂ vai de 21 a 100%;
    - a correção de sódio recusa alvo menor que o atual e solução com menos sódio que o
      paciente. No original, as duas davam volume negativo.
- **Por quê:**
  - Repetir o original deixa a usuária reconhecer cada número que já usa.
  - Repetir um erro de conta conhecido num app de dose é pior que avisar.
  - No original, um campo opcional inválido, como "0,5" na FiO₂, virava o valor padrão
    calado, e a PaFi saía absurda e marcada como normal.
- **Alternativas:**
  - Repetir tudo, inclusive os erros: descartada pelo motivo acima.
  - Corrigir também as faixas clínicas, como a PaFi pelos critérios de Berlim:
    descartada, porque é conduta e cabe à usuária.
- **Perde-se:** em dois pontos, o Aurora mostra algo diferente do que ela via no
  MedDeck, até ela revisar.

## D15 — Escores: textos e faixas do original, pontuação do instrumento publicado

- **Data:** 2026-12-12. **Aprovou:** Bruno, dentro da regra da D14.
- **Decisão:**
  - Os 13 escores repetem os títulos, as descrições, as faixas de corte, os textos e as
    cores do resultado do MedDeck. Um teste fixa cada faixa.
  - Em cinco deles o original não conseguia chegar ao total do instrumento: Glasgow,
    NEWS2, Child-Pugh, CIWA-Ar e Rockall. O Aurora pontua como o instrumento publicado,
    com uma escolha por parâmetro no lugar de caixas soltas. CHA₂DS₂-VASc ganhou a idade
    como escolha única, pelo mesmo motivo.
  - Toda escolha começa vazia, e o total só sai com todas marcadas. Um total parcial
    pareceria um Glasgow baixo, e um NEWS2 com sinais vitais já preenchidos como normais
    mostraria "Baixo risco" antes de qualquer medida.
  - NEWS2 ganhou o aviso do parâmetro isolado com 3 pontos. É o único acréscimo de
    conduta, e está marcado na lista de revisão para ela manter ou tirar.
- **Por quê:** é a mesma regra da D14. Um escore que soma errado leva a uma faixa errada:
  no original, só a bilirrubina entre 2 e 3 já classificava a cirrose como Child B.
- **Alternativas:** manter as caixas do original e só avisar. Descartada: o aviso não
  corrige o total, e a tela continuaria aceitando duas respostas no mesmo grupo.
- **Perde-se:** a ordem arrastável dos escores, até chegarem os favoritos. Nos cinco
  escores, a tela também ficou diferente da que ela conhece.

## D16 — Cor das categorias

- **Data:** 2026-12-12. **Aprovou:** Bruno.
- **Decisão:** a categoria de cada receita volta a ter a cor que tinha no MedDeck, em tom
  pastel e sem brilho nem piscar. Nas Minhas, ela era sempre azul. Em Adulto e
  Pediatria, a cor vinha da via: VO azul, IM âmbar, IV e inalatória lilás, tópica
  verde, emergência rosa. No tema claro, os mesmos tons ficam escuros. O texto da via
  continua ao lado, em cinza.
- **Por quê:** a cor deixa achar a receita de relance na lista, e a usuária já está
  acostumada a ela. O que a D7 recusou foi o neon, não a cor.
- **Conferido:** contraste de 9,8 a 12,5 no tema escuro e de 5,9 a 6,7 no claro; o mínimo
  é 4,5.
- **Alternativas:** pintar só a via. Descartada: o Bruno pediu a cor na categoria, que é
  onde ela estava no original.
- **Perde-se:** a cor deixa de ser reservada a cuidado, alerta e ao que se toca. Por isso
  a emergência usa rosa, e não o vermelho do alerta. O âmbar da IM fica perto do tom de
  cuidado; os dois não aparecem na mesma tela, porque nenhuma receita de pediatria é IM.

## D17 — Tela Plantão, na ordem de trabalho da usuária

- **Data:** 2026-12-12. **Aprovou:** Bruno, a partir do retorno da usuária no mesmo dia.
- **Decisão:**
  - O app abre na tela Plantão, que segue a ordem em que ela preenche o atendimento:
    exame físico, conduta e receitas. É a ordem da tela "Minhas" do MedDeck.
  - Exame físico: os textos prontos "Simples" e "Completa" e o gerador "Cirurgia", em
    que ela marca os achados com toques e copia o texto montado. O texto aparece na tela
    antes de copiar.
  - Conduta: os três textos prontos da categoria CONDUTAS.
  - Receitas: as Minhas, com as categorias em botões à vista. Cada receita abre no
    lugar, com o botão de copiar. Escolher a categoria rola até a lista, como no original.
  - A aba Receitas mantém as três listas (Minhas, Adulto, Pediatria), com o mesmo jeito
    de abrir no lugar. Condutas e Pacientes saíram da barra; entrou Documentos, que vai
    receber o atestado e a prescrição hospitalar.
- **Por quê:** ela usa o app na UPA, com tempo contado, para copiar e colar. Nas palavras
  dela, "não dá tempo de procurar". No original, copiar uma receita levava 3 toques; no
  Aurora, com a categoria numa lista suspensa e a receita em outra página, levava 5.
  Agora leva 3 de novo.
- **Alternativas:** manter a lista com página própria para cada receita. Descartada pelo
  número de toques.
- **Perde-se:** o endereço próprio de cada receita, que servia para abrir uma receita
  direto por link.

## D18 — Nenhum dado de paciente guardado

- **Data:** 2026-12-12. **Aprovou:** Bruno, a partir do retorno da usuária no mesmo dia.
- **Decisão:** o Aurora não guarda nada de paciente, em lugar nenhum. O exame físico, os
  sinais vitais e, quando vier, o atestado ficam só na memória da tela enquanto o app
  está aberto, e somem ao fechar. Saem o histórico de pacientes (D5) e o histórico das
  últimas receitas copiadas, que o original guardava no navegador.
- **Por quê:** ela disse que não fica gravado: o app serve para copiar e colar, e o
  prontuário é o do serviço. Sem dado guardado, não sobra dado de saúde no aparelho para
  vazar, e não é preciso PIN nem cifra.
- **Alternativas:** manter o histórico cifrado de 7 dias (D5). Descartada: ela não usa,
  e é o pedaço com mais risco e mais código.
- **Perde-se:** rever um atendimento depois de fechar o app.

## D19 — Cor nos botões, como no original

- **Data:** 2026-12-12. **Aprovou:** Bruno, que pediu cor na tela Plantão.
- **Decisão:** os botões de escolha voltam a ter as cores do MedDeck, nos mesmos tons pastel
  da D16:
  - o que está marcado fica na cor de destaque do app, com fundo tingido e um filete
    embaixo;
  - no exame físico, o achado alterado, as cruzes e a localização da dor ficam em âmbar;
    sinal negativo fica verde e sinal positivo fica rosa;
  - nas categorias, os seis atalhos que o original coloria ficam sempre coloridos: DOR
    rosa, IVAS azul, GECA e ATBS âmbar, ITU verde e GINECO lilás. As outras categorias
    ficam em cinza até serem escolhidas.
  - As cores passaram a se chamar pelo tom (ciano, âmbar, violeta, verde, rosa), porque
    agora servem a mais de uma coisa.
- **Por quê:** a cor faz o achado alterado saltar aos olhos antes de copiar, e os
  atalhos mais usados ficam fáceis de achar no meio de 36 botões. É o esquema que ela
  já conhece.
- **Conferido:** contraste do texto com o fundo em todos os estados (parado, mouse em
  cima, tocando, marcado): no mínimo 6,8 no tema escuro e 4,8 no claro. Para isso, o
  fundo do botão marcado é mais claro que no original.
- **Alternativas:** colorir todas as categorias. Descartada: com 36 cores, nenhuma se
  destaca.
- **Perde-se:** o rosa do sinal positivo e o da DOR são o mesmo tom, sem relação entre si.

## D20 — Dose das Minhas pelo peso e trocas de remédio

- **Data:** 2026-12-12. **Aprovou:** Bruno ("siga" para o resto da etapa 1).
- **Decisão:**
  - As receitas das Minhas que o original recalculava pelo peso ganham o campo "Peso
    (kg)" dentro da receita aberta, como lá. O texto na tela e o texto copiado já saem
    com as doses do peso.
  - O peso vale só para aquela receita e some ao fechar. Assim, o peso de uma criança
    não muda, sem querer, uma receita de adulto aberta ao lado.
  - O GECA pediátrico e o IVAS pediátrico ganham o botão de troca do original:
    ondansetrona por bromoprida e cetoprofeno por predisim.
  - As contas são as do original (D14), com correções no texto gerado, todas na lista de
    revisão do levantamento. A mais séria: "TOMAR 12 GOTAS POR KG", que dá para ler como
    12 gotas vezes o peso, vira "TOMAR 12 GOTAS". E a receita de Bactrim com frasco de
    400 + 80 mg/5 ml deixa de ser recalculada, porque a conta do original é a do frasco
    de 200 + 40 e daria o dobro da dose.
  - O peso precisa ser de pelo menos 1 kg. Acima de 40 kg aparece um aviso para conferir
    cada dose, porque só a dipirona tem dose máxima.
- **Por quê:** é o que ela já usa na UPA. Um texto de dose ambíguo, num papel que vai
  para a mão da família, é o tipo de erro que o app não pode introduzir.
- **Conferido:** teste com as saídas de cada caso, e uma comparação com a conta do
  original em 8.092 combinações de texto e peso. Só as correções de propósito diferem.
  Uma revisão independente do código achou o aviso de "sem cálculo" aparecendo quando a
  dose calculada coincidia com a do texto; foi corrigido, e os pontos clínicos dela
  foram para a lista de revisão.
- **Alternativas:** um peso só para a lista inteira, como na Pediatria. Descartada pelo
  risco de recalcular uma receita de adulto.
- **Perde-se:** digitar o peso de novo em cada receita aberta.

## D21 — Perfil do médico, tema e atestado

- **Data:** 2026-12-12. **Aprovou:** Bruno ("siga" para o resto da etapa 1).
- **Decisão:**
  - A aba Mais tem o perfil do médico (nome, CRM, cidade e cabeçalho) e a escolha entre
    tema escuro e claro (D7). Os dois ficam salvos só neste aparelho. São os únicos dados
    que o app guarda, e são da médica, não do paciente (D18). (Depois, a D24 acrescentou os
    favoritos, que também são dela.)
  - O perfil começa vazio. O original já vinha preenchido com uma prefeitura, uma cidade
    e o nome de um médico reais; aqui nenhuma instituição vem pronta, e o cabeçalho é o
    que ela digitar.
  - A aba Documentos tem o atestado do original: nome, CPF, dias de afastamento, CID-10,
    data de início e observação. A data abre no dia de hoje. O formulário fica na memória
    enquanto o app está aberto e some ao fechar.
  - O CID se busca por código ou nome na lista do original (322 códigos). Escolhido da
    lista, a folha leva só o código, como no original.
  - A folha impressa é montada pelo próprio app, com o arranjo do original: cabeçalho,
    título, texto do afastamento, CID, observação, cidade e data, e a assinatura com nome
    e CRM do perfil.
- **Por quê:** o atestado é o documento mais pedido no plantão depois da receita. O
  perfil evita digitar nome e CRM a cada folha, e ficar só no aparelho mantém fora do
  repositório público qualquer dado pessoal.
- **Conferido:** teste das datas (virada de mês e de ano), dos dias aceitos (1 a 365) e
  de um perfil corrompido no aparelho. Na tela, um nome digitado como código de página
  sai na folha como texto, sem virar imagem nem script.
  Uma revisão independente achou, e foi corrigido: a folha do paciente anterior ficava
  pronta para um Ctrl+P comum quando o navegador não avisava o fim da impressão; o app
  ficava em branco se o navegador bloqueasse o armazenamento; o espaçamento e o negrito
  dos dias diferiam do original; o ano "26" virava 1926; e o erro de um campo não sumia
  ao corrigir. A tela impressa sem folha sai nas cores do tema claro.
- **Alternativas:** imprimir por uma janela separada, com a folha montada em texto, como
  o original faz. Descartada: o que a médica digita poderia virar código na página.
- **Perde-se:** os três seletores de dia, mês e ano do original viram o campo de data do
  aparelho, que muda de aparência de um celular para outro.

## D22 — Imprimir receita, com atestado junto, e editar antes de copiar

- **Data:** 2026-12-12. **Aprovou:** Bruno ("siga" para o resto da etapa 1).
- **Decisão:**
  - As receitas das Minhas e a parte "Receita para casa" das de adulto ganham o botão
    "Imprimir", como no original. Ele abre uma janela com o nome do paciente, o texto da
    receita para editar e a opção "Gerar atestado médico junto", com os dias e o CID.
  - O CID vem preenchido: o da própria receita ou, se ela não tiver, o da categoria,
    pelo mapa do original (25 categorias).
  - A receita sai no receituário com o cabeçalho, o nome e o CRM do perfil (D21), sem
    logotipo. Receita e atestado saem numa impressão só, o atestado em página própria. O
    original abria duas janelas de impressão seguidas.
  - As receitas das Minhas ganham o "Editar" do original: o texto vira uma caixa editável,
    e o que for copiado ou impresso sai editado. "Descartar edição" volta ao texto da
    receita. Nada da edição é salvo; salvar uma receita nova fica para o editor (etapa 2).
  - O nome do paciente, o texto editado, os dias e o CID somem ao fechar a janela (D18).
- **Por quê:** imprimir a receita com o atestado no mesmo gesto é o que ela faz no fim de
  cada atendimento. Uma impressão só evita a segunda janela, que o celular às vezes
  bloqueia.
- **Conferido:** teste do CID por categoria; na tela, o texto com peso, troca e edição
  chega igual à folha; dias inválidos mostram erro e não imprimem; um nome digitado como
  código de página sai como texto (no original, o nome do paciente entrava na folha sem
  esse cuidado); e o aparelho só guarda o perfil e o tema.
- **Alternativas:** imprimir a receita e perguntar depois se quer o atestado, como uma das
  rotas do original. Descartada: são duas janelas e dois toques a mais.
- **Perde-se:** o logotipo da unidade no receituário. Ele é de uma instituição real, e o
  repositório é público.
- **Revisão independente (2026-12-12), corrigido:**
  - As folhas saíam com o espaço entre linhas maior que o do original; agora usam o
    espaçamento normal do navegador, como ele.
  - Uma data de início escolhida no atestado voltava para hoje ao sair da aba e voltar.
    Agora só a data que ninguém mexeu acompanha o dia.
  - "Dias de afastamento" aceitava "1e1" como 10 dias. Agora só aceita algarismos.
  - Enter num campo do atestado, ou na janela de imprimir receita, imprimia na hora.
    Agora só o botão imprime.
  - Erro antigo dos dias voltava ao desmarcar e marcar o atestado; o foco da janela vai ao
    nome do paciente por escolha, não por acaso; "Editar" leva o cursor para o texto; e o
    aviso acima de 40 kg continua à vista durante a edição.
  - Ficou como está, de propósito: "Imprimir" leva os mesmos itens que "Copiar", ou seja,
    os marcados ou, sem marcar nada, todos. No original, imprimir levava sempre todos.
    A folha impressa fica na memória até o navegador avisar que terminou de imprimir, e
    nunca é gravada.

## D23 — Prescrição hospitalar (internação)

- **Data:** 2026-12-12. **Aprovou:** Bruno ("siga" para o resto da etapa 1).
- **Decisão:**
  - A aba Documentos ganha a prescrição hospitalar do original, ao lado do atestado: dados
    do paciente, dieta, hidratação com o gotejo calculado, medicações principais,
    antibióticos, dextro com esquema de insulina, cuidados de enfermagem, exames e itens
    adicionais. As listas, os textos e a ordem das linhas na folha são os do original.
  - Os três esquemas de insulina (conservador, intensivo e hospitalar padrão) vêm como no
    original e se editam faixa a faixa, com "Restaurar protocolo".
  - A folha sai deitada, com a tabela numerada, a coluna de hora e 8 linhas em branco
    para completar à mão, e o cabeçalho, o nome e o CRM do perfil (D21).
  - Fica de fora o cabeçalho pronto de um hospital real que o original oferecia. A busca
    de medicamento dentro da prescrição entrou com a busca externa (D24), e salvar itens
    para as próximas prescrições entra com o editor (etapa 2).
  - Os campos de texto longo crescem com o texto, para a posologia inteira caber à vista
    no celular.
- **Por quê:** é o documento que ela monta quando um paciente fica internado, e o mais
  longo de escrever à mão.
- **Conferido:** teste das linhas geradas (padrão, hidratação com gotejo, dieta livre,
  insulina, exames, remédios desmarcados); na tela, a folha com o texto de cada seção e
  um nome digitado como código saindo como texto; e a bateria de larguras.
- **Alternativas:** guardar a prescrição para reaproveitar no dia seguinte. Descartada:
  seria dado de paciente guardado (D18).
- **Perde-se:** os emojis dos botões do original.
- **Revisão independente (2026-12-12):** as linhas geradas foram comparadas com as do
  original em 20 mil combinações de formulário, e só diferem nos dois pontos de propósito:
  a hidratação precisa de volume e tempo, e remédio principal sem texto não vira linha.
  Corrigido: tempo com vírgula ("1,5") dava o gotejo errado na folha; agora a conta lê a
  vírgula, e o que não é número não gera hidratação. Enter num campo imprimia; agora só o
  botão imprime. Ao remover o último item de uma lista, o foco ia para o topo da página;
  agora vai para o item vizinho ou para o primeiro botão de acrescentar. Também entraram
  os exemplos dentro dos campos e a frase "Tudo editável. Edite valores antes de
  imprimir.", como no original.

## D24 — Favoritos, busca de medicação e atalhos de teclado

- **Data:** 2026-12-12. **Aprovou:** Bruno ("siga" para o resto da etapa 1).
- **Decisão:**
  - Cada receita ganha uma estrela. A categoria "Favoritos" mostra só as marcadas, e nas
    outras as favoritas vêm primeiro, como no original. A estrela vale em todas as listas;
    no original, só nas de adulto.
  - Os favoritos ficam guardados no aparelho, como o perfil e o tema. O original os perdia
    ao recarregar a página. O que se guarda é só o código de cada receita marcada, nada do
    atendimento (D18).
  - A busca de medicação do original abre pela lupa do topo, de qualquer tela, e pelo
    "Buscar med" dos antibióticos e dos itens adicionais da prescrição hospitalar, onde
    "Inserir" põe o resultado na lista. Ela procura nas receitas do app, sem internet, e
    mostra até 40 resultados, primeiro os que têm o termo no nome.
  - Os botões de Whitebook, WeMeds, Bulário Anvisa, Medscape e Google abrem a busca do site
    numa aba nova, levando só o que ela digitou. Enter abre o Whitebook, como no original.
  - Atalhos do original: "/" vai para a busca de receitas, Esc limpa a busca, Alt+1 a
    Alt+5 trocam de seção. Alt só vale com os números de cima do teclado, para não
    atrapalhar quem digita acento com Alt e o teclado numérico.
  - Arrastar para mudar a ordem das categorias e dos escores entra com o editor (etapa 2),
    que é onde ela vai personalizar o app.
- **Por quê:** no plantão ela volta sempre às mesmas receitas, e a dose que não está no app
  ela confere num desses sites. Os atalhos servem quando ela usa o computador da unidade.
- **Segurança:** o que vai para o site externo é só o termo que ela digitou e mandou
  abrir. A aba nova não recebe acesso à página do Aurora (`noopener`) nem o endereço de
  onde veio (`noreferrer`).
- **Conferido:** testes da busca (acento, todas as palavras, prioridade pelo nome, texto
  copiado, endereço codificado) e dos favoritos (marcar, desmarcar, valor estragado no
  aparelho, favoritas primeiro); na tela, a estrela, o filtro, o foco que fica na estrela,
  os atalhos, a inserção na prescrição; a bateria de larguras; e o contraste da estrela,
  no mínimo 5,38 no tema claro.
- **Alternativas:** não guardar os favoritos, como o original. Descartada: marcar de novo a
  cada abertura tira o sentido de marcar.
- **Perde-se:**
  - o atalho "T" do original, que trocava o tema com uma letra só. Fica de fora porque uma
    tecla apertada sem querer muda a tela inteira; o tema continua em Mais;
  - os itens salvos da prescrição hospitalar, que o original também procurava na busca;
    entram com o editor (etapa 2);
  - o termo da busca guardado entre uma abertura e outra: a janela abre sempre vazia.
- **Revisão independente (2026-12-12), corrigido:**
  - Volume escrito "1.000" era lido como 1 ml, e a folha saía com 0 gts/min. Agora o ponto
    de milhar vale, e uma conta que dá zero não vai para a folha.
  - A busca incluía 15 receitas das Minhas que o original não procurava, e "Crise
    hipertensiva" aparecia duas vezes. Agora cobre o mesmo que o original: 279 itens.
  - Tirar a estrela dentro de "Favoritos" jogava o foco para o topo da página; agora ele
    vai para a estrela vizinha ou para "Limpar busca e categoria".
  - No Mac, Option com um número, dentro de um campo, trocava de seção e perdia o
    caractere; agora o atalho só vale quando a tecla é mesmo o número, como no original.
    No teclado sem a tecla "/", AltGr+Q passa a abrir a busca.
  - Os botões "Copiar" e "Inserir" de cada resultado dizem de qual remédio são, para
    quem usa leitor de tela, e o aviso de busca vazia é lido em voz alta.
  - Com o app aberto em duas janelas, a estrela marcada numa podia apagar a da outra;
    agora as duas se atualizam.
  - Achado no teste final: a janela só sumia quando o navegador avisava que tinha fechado.
    Num teste esse aviso não chegou, e a lupa não abria a busca de novo. Agora "Fechar",
    "Cancelar", "Imprimir", "Inserir" e Esc tiram a janela na hora, e o foco volta ao
    botão que a abriu.

## D25 — A "prescrição combinada" fica de fora

- **Data:** 2026-12-12. **Aprovou:** Bruno ("Deixar de fora").
- **Decisão:** o Aurora não ganha a "prescrição combinada", que juntaria várias receitas
  num texto só para copiar ou imprimir. Com isso, todo o conteúdo do original que existia
  de verdade está no Aurora, e a etapa 1 fecha.
- **Por quê:** no original esse recurso nunca chega à tela. A barra com "Copiar tudo",
  "Imprimir" e "Limpar" existe no código, mas nenhum botão do site a abre, e não há onde
  marcar receitas para juntar. Mesmo aberta, a parte que monta o texto das receitas de
  adulto lê um campo que elas não têm e daria erro. O pedido é trazer o que o original
  tem; construir isso seria inventar um recurso sem saber se ela quer, e pôr mais um
  controle em cada linha da tela que ela usa com pressa.
- **Conferido:** lido o código do original como texto (`toggleCombo`, `getComboText`,
  `combinePrint`, `combineCopy`): nenhuma outra parte do site chama `toggleCombo`.
- **Alternativas:** construir como recurso novo, com uma caixa de marcar em cada receita e
  uma barra com "N selecionadas", "Copiar tudo", "Imprimir" e "Limpar". Descartada por
  agora: não há pedido dela, e hoje cada receita já se copia e se imprime com um toque.
- **Perde-se:** juntar várias receitas de uma vez. Se ela sentir falta, o desenho entra
  com o editor (etapa 2), a partir do que ela pedir.

## D26 — Editor no aparelho (etapa 2, primeira parte)

- **Data:** 2026-12-12. **Aprovou:** Bruno ("Então pode fazer a etapa 2", e as respostas de
  escopo: ela muda tudo; cópia por arquivo; vale para iPhone e Android; o botão fica na
  própria receita).
- **Decisão:**
  - Ela altera, cria e apaga receitas das três listas, inclusive as doses da pediatria. No
    original só dava para criar itens novos; os que vinham prontos não mudavam.
  - Em cada receita aberta: "Alterar", "Histórico", "Voltar ao original" e "Apagar". Em
    cada lista: "+ Nova receita". Na linha da receita aparece "Alterada" ou "Nova".
  - Cada item guarda um registro das mudanças (até 30 por item), com data e hora. Desfazer,
    voltar ao original e usar uma versão antiga viram mudanças novas: o histórico conta
    tudo o que aconteceu. A sincronização da etapa 3 parte desse registro.
  - Dose da pediatria: um remédio por receita, como em todas as 47 do app; o texto
    copiado só traz o nome da receita e a observação, e com dois remédios não diria qual
    linha é de qual. Número com vírgula ou ponto no decimal ("0.25" vale 0,25); campo vazio
    vale zero (sem cálculo, ou sem dose máxima). Ponto seguido de três casas ("1.250") é
    recusado com explicação, porque pode ser mil duzentos e cinquenta ou um vírgula vinte e
    cinco. Na prescrição hospitalar "1.000" vale mil (D23); aqui não, porque a dose fica
    guardada e vale para toda criança atendida depois.
  - O formulário mostra a conta para 10 kg enquanto ela digita, e diz o que falta quando
    não há conta. Antes de salvar, pedem "Salvar mesmo assim": mudança de cinco vezes ou
    mais em mg/kg, mg/ml ou dose máxima; um desses números apagado ou preenchido onde
    estava em branco; e troca de unidade. O aviso diz o que era e o que ficou.
  - Salvar uma receita igual ao original conta como "Voltou ao original", e a receita
    deixa de aparecer como "Alterada".
  - O histórico mostra cada versão inteira, com todos os números da dose. "Usar esta
    versão" não pede confirmação: ela escolhe uma versão que está lendo, e a trava existe
    para erro de digitação.
  - Desfazer volta ao último estado diferente do atual. Receita que sai da lista mostrada
    depois de uma mudança (outra categoria, por exemplo) deixa um aviso com "Desfazer" no
    topo da lista.
  - Em Mais, "Suas edições": quantas alteradas, novas e apagadas; as apagadas com
    "Restaurar"; "Exportar cópia" e "Importar cópia". Importar junta a cópia às edições do
    aparelho, sem apagar nada, e vale a alteração mais recente de cada receita.
  - No iPhone fora da tela de início, um aviso pede para instalar o app antes de alterar.
    O app instalado guarda os dados separado do Safari e não sofre a limpeza de 7 dias
    (WebKit, "Tracking Prevention in WebKit", conferido em 2026-12-12); por isso o aviso
    também diz para exportar no Safari e importar no app instalado quem já alterou.
  - Calculadoras e escores continuam no código: conta nova ou mudada passa por teste.
- **Por quê:** ela é quem corrige o conteúdo clínico (as listas de revisão), e no plantão
  não dá para esperar outra pessoa mudar o app. O registro de mudanças dá o histórico e o
  desfazer que a D3 pede, sem perder nada.
- **Segurança:**
  - O que vem do aparelho ou do arquivo importado passa por regras campo a campo (tipo,
    tamanho, número válido, unidade conhecida, tipo de receita da lista) e vira objeto
    novo; arquivo com qualquer parte estragada é recusado inteiro. Nada é montado como
    HTML.
  - O endereço dev-bfam.github.io é o mesmo para todos os sites do Bruno no GitHub Pages,
    e o armazenamento do navegador é por endereço. Um outro site publicado ali poderia ler
    ou mudar as edições. Hoje não há outro; antes de publicar outro site nessa conta,
    mudar o Aurora para um domínio próprio.
  - Toda gravação lê de novo o que está guardado, porque outra janela aberta pode ter
    salvo no meio; assim uma janela não apaga o que a outra salvou.
  - Registro guardado que não se lê (estragado, ou gravado por uma versão mais nova do app)
    nunca é sobrescrito: as edições ficam bloqueadas e Mais avisa.
  - Quando o navegador recusa guardar, o formulário avisa e mantém o que ela escreveu.
  - O app pede ao navegador para guardar os dados de forma permanente.
- **Conferido:** testes das regras (todo o conteúdo do app passa por elas sem mudar; abrir
  e salvar sem mexer devolve cada receita igual; campo inválido, número estranho e
  arquivo adulterado são recusados), do registro (alterar, apagar, criar, voltar ao
  original, desfazer, limite de 30, juntar cópias) e do arquivo de cópia; na tela, todo o
  caminho de alterar, criar, apagar, desfazer, histórico, exportar, importar e restaurar;
  e a bateria de larguras, com as telas do editor.
- **Revisão independente (2026-12-12):** achou 14 pontos, todos corrigidos com teste antes;
  os três graves eram de dose. "0.250" virava 250. A trava comparava o remédio errado
  quando um era removido e não via a dose máxima apagada. Com dois remédios na mesma
  receita, o texto copiado não dizia de qual era cada dose. Os outros: desfazer preso
  depois de juntar duas cópias, uma janela apagando o que outra salvou, registro de versão
  nova sobrescrito, aviso do iPhone incompleto, histórico sem os números da dose, troca
  de lista com formulário aberto, foco perdido, rótulos e horários. Contraste dos avisos
  novos medido nos dois temas: o menor é 5,38:1.
- **Alternativas:**
  - Aba "Editor" separada, como no original. Descartada: ela teria de achar a receita de
    novo em outra tela.
  - Importar substituindo tudo. Descartada: levar a cópia do celular para o computador
    apagaria o que só o computador tinha.
  - Vários remédios numa receita de pediatria. Descartada: ver acima, o texto copiado.
- **Perde-se:**
  - até a etapa 3, celular e computador só ficam iguais pela cópia em arquivo;
  - o "Apagar todas" e o "Enviar todas para Minhas" do original: o que ela cria já entra
    na lista certa, e apagar tudo de uma vez é risco sem ganho.
- **Em aberto (ideias do Bruno, 2026-12-12), para ele decidir:**
  - Ela criar cálculos. Recomendação: não deixar escrever fórmula, porque uma fórmula
    digitada errado dá dose errada sem aviso; dose por peso ela já cria na pediatria, e
    outra conta ela descreve e entra no código, com teste.
  - Texto mais bonito. Recomendação: só na tela, se for o caso; o que ela copia vai para
    um sistema de texto simples, e negrito ou cor não passariam.

## D27 — Editor no aparelho (etapa 2, segunda parte)

- **Data:** 2026-12-12. **Aprovou:** Bruno ("Seguir com a parte 2"), dentro do escopo de
  D26: ela muda tudo o que é texto e dose; cálculos e escores ficam no código.
- **Decisão:**
  - Modelos do Plantão. Em "Exame físico", "Simples" e "Completa" ganham "Alterar" e
    "Apagar", e "+ Novo modelo" cria outro; o gerador "Cirurgia" continua no código. Em
    "Conduta", o mesmo. O formulário do modelo só pede nome e texto. No original, os
    modelos novos de exame ficavam numa barra chamada "anamnese", ao lado de Simples,
    Completa e Cirurgia; aqui essa barra é o Exame físico (D17). Os modelos de conduta
    continuam em Minhas, na categoria CONDUTAS, e por isso também aparecem em Receitas.
  - "Salvar como nova em Minhas": na receita de texto editada para copiar (D22), guarda a
    versão editada como receita nova em Minhas, com nome e categoria que ela escolhe. A
    receita de origem não muda. Com o peso preenchido, o botão não aparece: o texto
    calculado traz a dose daquela criança, sem o "POR KG", e viraria a dose de todas as
    seguintes. Ela edita sem o peso para salvar.
  - Itens salvos da prescrição hospitalar. "Salvar" em cada antibiótico e em cada item
    adicional guarda aquele texto no aparelho. "Meus salvos" mostra os guardados: um toque
    põe o item na prescrição, e "Remover" tira dos salvos, com "Desfazer". Até 50 por
    lista, 300 caracteres cada, sem repetir. No original eram as mesmas duas listas.
  - Ordem. Em Mais, "Ordem": ela escolhe a lista (as categorias de cada lista de receitas,
    os modelos de exame físico e de conduta, cada grupo de calculadoras e os escores) e
    muda com "Subir" e "Descer"; "Voltar à ordem original" desfaz. O que for criado depois
    entra no fim. A ordem das abas continua fixa (D17).
  - A cópia em arquivo (D26) leva também os itens salvos e a ordem. Cópia antiga, sem
    eles, ainda entra. Importar junta os salvos; da ordem, só traz a das listas que este
    aparelho ainda não arrumou, para não desfazer o que ela arrumou aqui.
  - Favoritos, salvos e ordem passaram a usar a mesma peça de guardar: toda gravação
    parte do que está guardado agora, como as edições (D26), e outra janela aberta se
    atualiza sozinha.
- **Por quê:** completa o que o original deixava ela mudar no plantão. A ordem e os salvos
  poupam toques em cada atendimento.
- **Segurança:**
  - Item salvo e receita salva como nova são texto livre: o app não tem como saber se ali
    há dado do paciente. Por isso salvar é sempre um toque dela, nunca automático, e há
    aviso nos dois: no bloco "Meus salvos" ("Não salve nada do paciente."), que o leitor
    de tela lê junto com cada "Salvar", e no alto do formulário da receita nova. O resto
    da prescrição continua só na memória (D18).
  - Salvos e ordem não têm número de versão, como as edições têm: uma janela aberta com
    uma versão antiga do app, ao gravar, descarta o que não conhece. Hoje não há o que
    perder; se uma versão futura mudar o formato deles, precisa de número de versão antes.
  - A ordem é guardada como lista de pares, e não como objeto com o nome da lista na
    chave: o nome vem do aparelho ou do arquivo, e um nome como "__proto__" numa chave de
    objeto mexeria em todos os objetos do app.
  - Salvos e ordem lidos do aparelho ou do arquivo passam por limpeza (tipo, tamanho,
    repetição e quantidade); o que não passa é descartado.
- **Alternativas:**
  - Arrastar para mudar a ordem, como no original. Descartada: no celular, arrastar briga
    com a rolagem, não funciona com teclado nem com leitor de tela, e solta no lugar
    errado com facilidade. "Subir" e "Descer" fazem o mesmo, um passo por toque.
  - Botões de ordem dentro de cada lista. Descartada: encheriam a tela do plantão de
    botões usados uma vez.
  - Salvar os itens da prescrição sozinho, como histórico. Descartada: guardaria texto que
    pode ter dado do paciente.
- **Perde-se:** arrastar; o "✕" ao lado de cada modelo do original, que apagava sem abrir
  (aqui "Apagar" fica no modelo aberto, com "Desfazer").
- **Conferido:** testes da peça de guardar (lê de novo antes de gravar, não perde o valor
  quando o navegador recusa), dos salvos (limites, repetição, limpeza, juntar), da ordem
  (aplicar, subir e descer, nomes perigosos, juntar) e da cópia antiga sem salvos e sem
  ordem; da importação que avisa o que não ficou guardado; na tela, todo o caminho de cada
  parte; e a bateria de larguras, agora com 26 telas, incluindo modelo aberto, salvos com
  item longo e a lista de escores na Ordem.
- **Revisão independente (2026-12-12):** achou 9 pontos, todos corrigidos e conferidos na
  tela. Os dois graves: trocar de modelo com o formulário aberto levava o texto do
  anterior, e salvar ali gravaria um modelo por cima do outro (o "Desfazer" também ia
  junto); e "Salvar como nova" guardava o texto já calculado pelo peso de uma criança. Os
  outros: importação que dizia "importada" quando salvos ou ordem não ficavam guardados;
  favorita que não ficava guardada sem aviso; o aviso dos salvos longe do botão para quem
  usa leitor de tela; mensagens repetidas que o leitor não relia; dois botões com o mesmo
  nome; o CID perdido ao salvar como nova; e repetições e sobras no código. Contraste dos
  avisos novos medido nos dois temas: o menor é 5,93:1.

## D28 — Sincronização entre aparelhos (etapa 3)

- **Data:** 2026-12-12. **Aprovou:** Bruno ("Começar etapa 3", e nas perguntas de escopo:
  repositório privado, sem PIN, tudo o que a cópia leva, autoria dele com o nome do
  aparelho).
- **Altera:** a D3 (o registro vai para outro repositório, e não para este) e a D4
  (repositório, PIN e autoria).
- **Decisão:**
  - Onde: um repositório privado, `dev-bfam/aurora-dados`, arquivo `aurora.json`, no
    formato da cópia em arquivo (D26, D27). O app só lê e grava esse arquivo, pela API do
    GitHub.
  - Chave: fine-grained, da conta dev-bfam, uma por aparelho, só com "Contents" de leitura
    e escrita no aurora-dados, validade de 365 dias, o máximo que a conta aceita (366, a
    primeira escolha, foi recusado pelo GitHub em 2026-12-13). É colada uma vez em Mais,
    "Sincronização", e fica guardada no aparelho, sem PIN. O app recusa a chave clássica
    (`ghp_` e parecidas), que alcança todos os repositórios da conta; não liga se o
    aurora-dados não for privado; e não mostra a chave de volta depois de ligar. Como criar, renovar e cancelar: [operacao.md](operacao.md).
  - Autoria: cada gravação sai em nome do dono da chave (o Bruno), com o nome do aparelho
    na mensagem ("Sincronizado pelo aparelho "celular"").
  - O que vai: tudo o que a cópia leva, ou seja, as edições de receitas e modelos, as
    favoritas, os itens salvos, a ordem e o perfil. O tema fica em cada aparelho.
  - Quando: ao abrir o app; 3 segundos depois de cada mudança; quando a internet volta;
    quando o app volta à tela depois de mais de um minuto; e no botão "Sincronizar agora".
  - Como junta:
    - As edições somam o registro de cada receita (D26), e vale a alteração mais recente.
      Apagar também viaja.
    - Favoritas, salvos, ordem e perfil não têm registro. Para eles, o app guarda o estado
      da última sincronização (a base) e compara os dois lados com ela, como o Git. O que
      foi tirado aqui depois da base sai também do GitHub. O que entrou aqui entra lá. O
      que só mudou no outro aparelho chega. Se os dois aparelhos mudaram a mesma lista de
      ordem, ou o perfil, vale a deste aparelho.
    - Na primeira vez, sem base, soma os dois lados, e nada se perde.
    - Se outro aparelho gravou no meio, o GitHub recusa a gravação, e o app lê de novo,
      junta e tenta mais uma vez, até 3 vezes.
    - Só grava quando algo mudou. Compara o conteúdo, e não o texto: a ordem das receitas
      no registro e a das listas arrumadas mudam de um aparelho para o outro, e os dois
      regravariam sem fim.
    - Cada mudança nova fica depois da última do mesmo item, mesmo com o relógio do aparelho
      atrasado ou com uma data no futuro vinda de outro: a correção dela sempre vale. Duas
      mudanças no mesmo instante, em aparelhos diferentes, ficam na mesma ordem nos dois.
    - Desligar e ligar de novo, para trocar a chave vencida, guarda a base: o que foi tirado
      no outro aparelho nesse meio-tempo não volta.
    - Assim que junta o que chegou, o que está no GitHub vira a base, antes de enviar. Se o
      envio falhar, o que ela mudar depois continua contando como mudança deste aparelho.
  - O que chega do GitHub passa pela mesma validação da cópia em arquivo (D26): até 2 MB,
    o formato, e o tipo e o tamanho de cada campo. Acima de 2 MB, o app também não envia, e
    avisa: um arquivo maior os outros aparelhos não leriam. Um arquivo que não se lê nunca é
    gravado por cima: o app mostra o aviso e para. Se as edições do aparelho não se leem
    (D26), a sincronização também para, sem enviar nem receber.
  - Em Mais, a tela mostra a última sincronização e a lista do que chegou de outro
    aparelho, até ela tocar em "Entendi": uma linha por receita, com o nome, "(apagada)"
    quando foi apagada, e os números quando a dose da pediatria mudou cinco vezes ou mais,
    com "Confira", em destaque e no topo da lista, como o editor pediria confirmação (D26). O
    aviso é guardado logo que a mudança chega, mesmo que o envio falhe depois. Só entra o que
    mudou a receita neste aparelho: histórico antigo que chega sem mudar nada não aparece.
    Uma dose mudada em outro lugar não passa sem aparecer.
  - Datas impossíveis, ou no ano 9999, tornam o arquivo ilegível: travariam a ordem das
    mudanças ou o registro do aparelho.
- **Por quê:**
  - Repositório privado, e não este: uma chave com escrita no repositório do app poderia
    mudar o código, e a publicação automática poria no ar um app de doses adulterado. Com
    o aurora-dados, o pior que uma chave vazada faz é mudar os dados, e o histórico mostra
    o quê e de qual aparelho.
  - Sem PIN: o PIN pediria digitação a cada abertura, no plantão. Além disso, uma chave
    cifrada no navegador por 4 a 6 dígitos se quebra depressa por quem tem o aparelho na
    mão. A proteção que vale é a chave só alcançar os dados e poder ser cancelada.
  - Autoria do Bruno: a usuária não tem conta no GitHub, e o histórico já diz de qual
    aparelho veio cada gravação.
  - Base de três lados: somar só os dois lados faria a favorita desmarcada aqui voltar
    marcada, vinda do outro aparelho.
  - Sem guardar a resposta no navegador: o GitHub manda guardar a leitura por 60 segundos,
    e o app leria o arquivo velho e gravaria em conflito.
- **Segurança:**
  - A chave vai só no cabeçalho, e só para `api.github.com`. Nunca vai no endereço, em
    mensagem de erro, no registro do console, na cópia em arquivo nem no arquivo
    sincronizado.
  - A chave fica no armazenamento do endereço `dev-bfam.github.io`, que é o mesmo para
    todos os sites da conta no GitHub Pages, inclusive um site pessoal nesse endereço. O aviso da D26 vale mais agora: antes de
    publicar outro site ali, mudar o Aurora para um domínio próprio.
  - O aurora-dados guarda o perfil e os textos livres que ela salvar (itens salvos,
    receitas novas). Os avisos para não salvar nada do paciente continuam (D27), e nenhum
    dado de paciente é guardado (D18). O que vai para o aurora-dados fica no histórico dele
    mesmo depois de apagado no app: por isso ele só pode ser privado, e o app confere.
- **Alternativas:**
  - Gravar neste repositório, como dizia a D4. Descartada por causa da publicação
    automática (acima).
  - PIN cifrando a chave. Descartada (acima).
  - Autoria da usuária, pelo e-mail privado da conta dela. Ela teria de criar conta no
    GitHub só para isso.
  - Um serviço de banco de dados à parte. Seria mais uma conta, mais um custo e mais um
    lugar com os dados, sem histórico de cada mudança.
- **Perde-se:**
  - Renovar a chave todo ano, em cada aparelho, fica com o Bruno.
  - Quem pegar o aparelho destravado consegue a chave, e com ela muda os dados até a chave
    ser cancelada.
  - Num aparelho novo, a primeira sincronização soma os dois lados, e o perfil preenchido
    nele vale sobre o do GitHub.
  - Um aparelho com o relógio adiantado deixa datas no futuro no histórico das receitas que
    mudar. A correção seguinte vale mesmo assim, mas o histórico mostra a data errada.
  - Voltar o arquivo a uma versão antiga no GitHub não desfaz nada, porque os aparelhos
    devolvem as alterações. Desfazer é pelo app.
  - Se os dois aparelhos mudaram a mesma lista de ordem entre duas sincronizações, fica a
    de um deles.
  - O app confere que o aurora-dados é privado só ao ligar. Se alguém o tornar público
    depois, o app não percebe; por isso está em "O que nunca fazer" (operacao.md).
- **Conferido:** testes da junção (favoritas, salvos, ordem e perfil, com e sem base), da
  conversa com o GitHub (chave só no cabeçalho, sem guardar a resposta, arquivo grande
  pelo blob, limite, texto que não se lê, cada falha com o seu motivo, sem a chave na
  mensagem) e da sincronização com um GitHub de mentira (primeiro e segundo aparelho,
  gravação de outro aparelho no meio, arquivo estragado ou de versão mais nova nunca gravado
  por cima, edições ilegíveis, desligar). Na tela, com o GitHub simulado na página e uma
  chave de mentira: ligar, mudança que vai sozinha, receita que chega, chave recusada,
  repositório público, "Entendi" e desligar, com o foco em cada passo. A bateria de larguras
  ganhou 3 telas (29 no total), uma delas com a lista do que chegou e um nome longo.
- **Revisão independente (2026-12-12):** achou 11 pontos, todos corrigidos, cada um com o
  teste que mostrava a falha antes. Os dois graves: uma mudança feita enquanto o envio estava
  no caminho se perdia na sincronização seguinte; e uma mudança com data no futuro (relógio
  adiantado, ou alguém com a chave) desfazia para sempre a correção dela. Os outros: mudança
  de dose vinda de outro aparelho sem aviso que ficasse; dois aparelhos com listas arrumadas
  diferentes regravando a cada sincronização; desligar no meio que deixava a tela "ligada";
  arquivo que passaria do limite e travaria todos os aparelhos; repositório público aceito;
  base perdida ao trocar a chave; chave guardada antes do estado; avisos que prometiam
  "tenta de novo sozinho" sem tentar; e sobras no código.
  Uma segunda revisão, só das correções, confirmou dez e achou que o aviso de dose ainda se
  perdia quando o envio falhava logo depois de receber, e mais 8 pontos menores: favorita
  marcada de novo que sumia depois de um envio que falhou; lista cortada em 30 linhas; receita
  apagada e restaurada que continuava "(apagada)"; data impossível ou no ano 9999 que
  travava o registro; registro antigo fora de ordem; histórico sem mudança listado como
  novidade; dois limites do GitHub com o aviso errado; e um aviso que dizia "nada foi
  enviado" sem envio. Todos corrigidos, cada um com o teste que mostrava a falha. Contraste
  medido nos dois temas: a lista, 15,56:1; a linha de dose e os avisos de erro, 6,54:1 no
  claro e 8,08:1 no escuro.

## D29 — Regra de segurança da página (CSP)

- **Data:** 2026-12-13. **Aprovou:** Bruno ("Sim, adicione").
- **Decisão:** o site publicado traz, no topo da página, uma regra do navegador
  (Content-Security-Policy). Tudo o que a página carrega vem do próprio endereço. Conexão em
  segundo plano só sai para o próprio endereço e para o repositório de dados
  (`api.github.com/repos/dev-bfam/aurora-dados`), não para o resto do GitHub. Fica sem
  plug-in, sem envio de formulário e sem troca do endereço-base. A regra está em
  `src/csp.ts` e entra só no build de publicação: no modo de desenvolvimento, ela
  atrapalharia o recarregamento automático. A publicação para se a regra não estiver na
  página montada.
- **Por quê:** a chave da sincronização fica no aparelho (D28). Sem a regra, um script estranho
  na página mandaria a chave para fora numa conexão em segundo plano, sem nada aparecer na tela.
  Liberar o GitHub inteiro não bastava: daria para guardar a chave num gist da conta de outra
  pessoa sem sair de `api.github.com`. Por isso a conexão fica presa ao caminho do
  repositório de dados.
- **O que a regra não resolve:**
  - **Navegação.** Nenhum navegador tem regra para limitar a troca de página. Um script
    estranho ainda poderia levar a chave mudando o endereço da página ou abrindo uma janela,
    e isso é visível para quem estiver usando. A regra estreita a saída, mas não fecha.
  - **Dependência adulterada.** Ela entra no mesmo arquivo do app e roda como se fosse o app,
    e a regra não a distingue. Contra isso valem as duas semanas de atraso nas atualizações
    (D11) e a chave que só alcança os dados.
  - **O mesmo endereço.** "Próprio endereço" é `dev-bfam.github.io`, o mesmo de todos os sites
    da conta. Outro site ali leria a chave direto do aparelho, sem conexão nenhuma: continua
    valendo o aviso da D26 e da D28.
  - **Limites da regra dentro da página.** A regra vai na página, e não no servidor, porque o
    GitHub Pages não deixa mudar o que o servidor manda. Assim, ela não impede que outro site
    mostre o Aurora dentro de um quadro, nem avisa quando bloqueia algo.
- **Alternativas:**
  - Mandar a regra pelo servidor, o que cobre também os quadros. Isso pede outra hospedagem, ou
    um domínio próprio atrás de um serviço que mude o que o servidor manda; fica para quando o
    Aurora tiver domínio próprio.
  - Liberar `api.github.com` inteiro, que era a primeira versão. A revisão mostrou o caminho
    pelo gist, e a versão foi trocada.
- **Conferido:**
  - O teste exige a regra exata: qualquer mudança nela falha.
  - Na tela, com o site montado: nenhuma violação ao abrir nem nas 29 telas da bateria, nas 7
    larguras. O repositório de dados e o arquivo dele ficam liberados. Ficam bloqueados os
    gists, o repositório do app, um nome parecido (`aurora-dados-x`), outro endereço e
    script escrito na página. Os botões coloridos mantêm a cor, e o app continua abrindo sem
    internet.
  - O GitHub não resolve caminho com barra codificada para outro lugar: `aurora-dados/..%2F..`
    dá 404.
  - Revisão independente: 6 pontos. Foi corrigido o caminho pelo gist, a promessa exagerada no
    texto, o teste frouxo, a conferência na publicação, o aviso do Vite e as linhas repetidas.
    O ponto do mesmo endereço já estava registrado.

## D30 — Plantão e Receitas na largura da tela, no computador

- **Data:** 2026-12-13. **Pediu:** a usuária, que usa o app no computador do consultório
  com 67% de zoom, para achar as coisas sem rolar tanto, como no original. **Aprovou:**
  Bruno ("Sim, faça").
- **Decisão:** no computador (a partir de 1024 px), Plantão e Receitas usam a largura da tela,
  até 1792 px:
  - Exame físico e Conduta lado a lado, a partir de 1280 px;
  - as categorias ficam em botões de 32 px de altura quando o aparelho usa mouse; no toque,
    continuam com os 44 px da D7;
  - as receitas ficam em colunas de pelo menos 304 px, de 2 a 5 conforme a largura;
  - a receita aberta ocupa a linha inteira, com o título e o texto na largura de leitura de
    antes (768 px).

  O celular fica igual. As outras seções continuam na coluna de 768 px, porque formulário
  esticado na tela toda fica ruim de ler.
- **Por quê:** medido em 1280×720, o Plantão tinha 6.589 px de altura (9,2 telas) numa coluna
  de 768 px. As 38 categorias ocupavam 6 fileiras, e a lista só começava abaixo da primeira
  tela. Com os 67% de zoom dela, ainda eram cerca de 7 telas.
- **Resultado medido (Plantão):**
  - 1280×720: 2.882 px (4 telas), categorias em 4 fileiras, receitas em 3 colunas.
  - 2040×955, o equivalente aos 67% de zoom num monitor de 1366 px (o tamanho do monitor dela
    não foi medido): 2,2 telas, categorias em 3 fileiras,
    5 colunas e 15 receitas já na primeira tela.
  - 2880×1350 (67% num monitor de 1920): 1,5 tela e 40 receitas na primeira.
  - 1024×768: 5 telas, 2 colunas. O celular não muda.
- **Alternativas:**
  - Só o zoom de 67%: resolve o tamanho, não a coluna estreita, e sobram cerca de 7 telas.
  - Categorias compactas também no toque: fere o alvo de 44 px da D7.
  - Colunas em "jornal": abrir uma receita empurraria as outras de uma coluna para outra.
- **Perde-se:**
  - A receita aberta desce para a linha de baixo e deixa um vazio onde estava. A ordem de
    leitura e a do Tab não mudam.
  - No mouse, o alvo das categorias fica menor que os 44 px da D7, mas ainda acima dos 24 px
    da norma de acessibilidade (WCAG 2.5.8). A letra continua do tamanho de sempre.
  - Notebook com tela de toque se apresenta como aparelho de mouse e recebe os botões de 32 px
    também sob o dedo. O computador do consultório é de mesa, com teclado e mouse.
- **Conferido:**
  - Bateria de 29 telas em 9 larguras (320, 375, 740×360, 1024, 1280, 1536, 1920, 2040×955 e
    2880×1350), sem problemas: sem rolagem para o lado, sem controle sem nome, sem id
    repetido, e alvo mínimo de 44 px no toque e de 24 px no mouse.
  - O exame de cirurgia cabe na meia coluna (465 px em 1280), sem texto cortado.
  - 292 testes, tipos sem erro.
  - Revisão independente: nenhum defeito de funcionamento. Apontou três pontos esticados ou
    inúteis, todos corrigidos: o formulário de nova receita e o seletor Adulto/Pediatria/Minhas
    ocupavam a tela toda e agora param em 768 px, como a busca; e a letra menor nas
    categorias saiu, porque não mudava a altura do botão. Achou também um defeito antigo, fora
    desta mudança: em Favoritos, o foco depois de tirar uma estrela pode cair no botão errado.
    Corrigido logo depois: a busca passou a olhar só as estrelas, e a falha, reproduzida no
    navegador, deixou de acontecer.

## D31 — Rosa claro "quase transparente" e tema claro em quase-branco

- **Data:** 2026-12-13. **Pediu:** a usuária: "queria rosa". Entre os três rosas da imagem,
  escolheu o 2, "mas deixa um pouco mais claro", "como se fosse quase transparente, mas
  rosa". Também pediu, pelo Bruno, quase-branco no tema claro em vez de branco.
  **Aprovou:** a usuária, pela imagem do resultado nos dois temas (Bruno: "Aprovou,
  publica", 2026-12-13).
- **Decisão:**
  - A cor de destaque, que era verde-água, passa a ser rosa: `#fbbeea`, um rosa claro, no
    tema escuro; `#a12589`, um rosa forte, no tema claro, porque rosa claro sobre fundo claro
    não se lê.
  - Os botões principais (Copiar, Salvar e os outros cheios) deixam de ser chapados e viram
    um véu rosa, com letra e contorno rosa. O véu é a própria cor de destaque com 20% de
    força no escuro (28% com o mouse em cima) e 10% no claro (15%).
  - Tema claro: fundo `#f7f7f5`, barra `#eeeeeb` e filete `#d9d7d4` no lugar do branco e
    dos cinzas frios. O âmbar do claro vai de `#8a5a00` para `#845400`, para continuar
    legível nesse fundo.
  - A impressão continua em papel branco, com o rosa do tema claro.
- **Por quê:** é o pedido dela. O rosa do tema claro saiu mais escuro que o da imagem
  (`#b01295`): sobre o véu, na barra cinza, aquele ficava em 4,34:1, abaixo do mínimo de
  4,5:1.
- **Resultado medido:** a bateria passou a medir o contraste de todo texto visível contra o
  fundo real que fica atrás dele, véu incluído. Nas 29 telas, 9 larguras e dois temas, nenhum
  texto ficou abaixo de 4,5:1. Letra rosa sobre o véu, com o mouse em cima, que a bateria não
  alcança: 5,87:1 no pior caso do escuro e 4,61:1 no do claro.
- **O que se perde:** a marcação comum, agora rosa, fica parecida com o sinal positivo da
  D19, que já era rosa (por exemplo, "Murphy +"), principalmente no tema escuro. Antes, a
  marcação era verde-água. O "+" no texto continua dizendo qual sinal é positivo.
- **Alternativas recusadas:** o rosa chapado da imagem, recusado por ela ("mais claro"); os
  rosas 1 (Chiclete) e 3 (Orquídea).
