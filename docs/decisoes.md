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
    revisão do levantamento. O peso precisa ser de pelo menos 1 kg, e acima de 40 kg
    aparece um aviso para conferir cada dose, porque só a dipirona tem dose máxima. A mais séria: "TOMAR 12 GOTAS POR KG", que dá para
    ler como 12 gotas vezes o peso, vira "TOMAR 12 GOTAS". E a receita de Bactrim com
    frasco de 400 + 80 mg/5 ml deixa de ser recalculada, porque a conta do original é a
    do frasco de 200 + 40 e daria o dobro da dose.
- **Por quê:** é o que ela já usa na UPA. Um texto de dose ambíguo, num papel que vai
  para a mão da família, é o tipo de erro que o app não pode introduzir.
- **Conferido:** teste com as saídas de cada caso, e uma comparação com a conta do
  original em 8.092 combinações de texto e peso. Só as correções de propósito diferem.
- **Alternativas:** um peso só para a lista inteira, como na Pediatria. Descartada pelo
  risco de recalcular uma receita de adulto.
- **Perde-se:** digitar o peso de novo em cada receita aberta.
