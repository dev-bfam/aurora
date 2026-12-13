# Como usar o Aurora

Para quem usa o app no plantão. Endereço: https://dev-bfam.github.io/aurora/

## Instalar no celular

- **iPhone:** abra o endereço no Safari, toque em Compartilhar e depois em "Adicionar à Tela
  de Início". Faça isso antes de alterar receitas, e use sempre o app da tela de início:
  - no Safari, as alterações somem se o app ficar 7 dias sem ser aberto;
  - o app da tela de início guarda as alterações separado do Safari. Se você já alterou
    receitas no Safari, exporte a cópia ali e importe no app instalado (veja "Levar as
    alterações para um aparelho sem sincronização").
- **Android:** abra no Chrome, toque no menu (os três pontos) e em "Instalar app" ou
  "Adicionar à tela inicial".

Instalado, o app abre sem internet.

## O que fica guardado

- Fica no aparelho: o perfil do médico, o tema, as favoritas, as receitas e os modelos que
  você alterar, criar ou apagar, os itens que você salvar na prescrição hospitalar e a ordem
  que você escolher. Com a sincronização ligada, tudo isso, menos o tema, vai também para os
  seus outros aparelhos, por um repositório privado no GitHub.
- Não fica em lugar nenhum: nada do paciente. Exame, atestado e prescrição hospitalar somem
  ao fechar o app. O único texto da prescrição que fica é o que você salvar com "Salvar":
  por isso, não salve nada do paciente.

## Mudar uma receita

1. Abra a receita e toque em "Alterar".
2. Mude o que precisar e toque em "Salvar". A receita passa a mostrar "Alterada".
3. Errou? "Desfazer" logo abaixo volta ao que era. "Histórico" mostra cada versão, com data
   e hora, e "Usar esta versão" volta a qualquer uma. "Voltar ao original" traz o texto do
   MedDeck.

Na pediatria, cada receita tem um remédio, e o formulário mostra a conta para uma criança
de 10 kg enquanto você digita. Use vírgula no decimal (12,5) e escreva mil sem ponto
(1000). O app pede confirmação antes de salvar quando um número da dose muda cinco vezes
ou mais, fica em branco ou é preenchido, e quando a unidade muda.

Para criar, toque em "+ Nova receita" na lista. Para apagar, "Apagar" na receita aberta; o
"Desfazer" aparece em seguida, e as apagadas ficam em Mais, "Suas edições", com
"Restaurar".

Os modelos de exame físico e de conduta, na tela Plantão, mudam do mesmo jeito: "Alterar"
e "Apagar" no modelo aberto, e "+ Novo modelo" para criar.

Editou o texto de uma receita para copiar e quer guardar essa versão? "Salvar como nova em
Minhas" cria uma receita nova com ela; a de origem não muda. Com o peso preenchido o botão
não aparece, porque o texto calculado traz a dose daquela criança: apague o peso e edite de
novo para salvar.

Se uma receita sair da lista que está na tela (por exemplo, porque mudou de categoria), um
aviso aparece no topo da lista, com "Desfazer".

## Itens salvos da prescrição hospitalar

Em Antibióticos e em Itens adicionais, "Salvar" ao lado de um item guarda aquele texto no
aparelho. Ele aparece em "Meus salvos", logo abaixo: um toque põe o item na prescrição.
"Remover" tira dos salvos, e "Desfazer" traz de volta. Cabem 50 itens por lista.

## Mudar a ordem

Em Mais, "Ordem", escolha a lista (categorias, modelos, calculadoras ou escores) e use
"Subir" e "Descer". "Voltar à ordem original" desfaz tudo naquela lista.

## Sincronizar entre aparelhos

Com a sincronização ligada, o que você muda num aparelho chega aos outros: receitas e
modelos, favoritas, itens salvos, ordem e perfil. Quem liga é o Bruno, uma vez em cada
aparelho, com uma chave que só serve para os dados do Aurora.

- Funciona sozinha: ao abrir o app, alguns segundos depois de cada mudança, quando a
  internet volta e quando você volta ao app depois de um tempo.
- Sem internet, nada se perde: as mudanças ficam no aparelho e vão quando a conexão voltar.
- Em Mais, "Sincronização" mostra a última vez que deu certo e o que chegou de outro
  aparelho, até você tocar em "Entendi". Se a dose de uma receita da pediatria mudou muito
  no outro aparelho, aparecem os números e "Confira": confira a receita.
- "Sincronizar agora" não espera.
- Se a mesma receita mudou nos dois aparelhos, vale a alteração mais recente.
- Se aparecer um aviso de chave recusada, chame o Bruno: a chave vence uma vez por ano.

## Levar as alterações para um aparelho sem sincronização

Num aparelho sem a sincronização ligada, celular e computador só ficam iguais pela cópia:

1. No aparelho onde você alterou: Mais, "Suas edições", "Exportar cópia". Sai um arquivo
   `aurora-copia-(data).json`.
2. Mande o arquivo para o outro aparelho (por e-mail para você mesma, por exemplo).
3. No outro aparelho: Mais, "Suas edições", "Importar cópia" e escolha o arquivo.

A cópia leva também os itens salvos e a ordem. Importar junta a cópia ao que já existe no
aparelho, sem apagar nada; se a mesma receita mudou nos dois, vale a alteração mais
recente, e a ordem de uma lista que você já arrumou neste aparelho fica como está. Exportar de vez em quando também serve de
cópia de segurança.
