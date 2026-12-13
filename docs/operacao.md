# Operação do Aurora

Para quem cuida do app (hoje, o Bruno). A usuária não precisa ler isto: o uso está em
[uso.md](uso.md).

## Sincronização entre aparelhos

Cada aparelho grava o que mudou num repositório privado,
[dev-bfam/aurora-dados](https://github.com/dev-bfam/aurora-dados), arquivo `aurora.json`.
Cada aparelho entra com uma chave própria, que só alcança esse repositório. O porquê de
cada escolha está na D28 de [decisoes.md](decisoes.md).

### Criar a chave de um aparelho

Uma chave por aparelho: se um for perdido, cancela-se só a dele.

1. No navegador **do próprio aparelho**, entre no GitHub com a conta dev-bfam e abra:

   https://github.com/settings/personal-access-tokens/new?name=Aurora%20-%20celular&expires_in=365&contents=write

   O endereço já preenche o nome, a validade de 365 dias (o máximo que a conta dev-bfam
   aceita) e a permissão de escrita no conteúdo. Troque "celular" no nome pelo aparelho
   (por exemplo, "Aurora - computador").
2. Confira na página:
   - **Resource owner:** dev-bfam.
   - **Repository access:** "Only select repositories", e escolha só **aurora-dados**. O
     endereço não preenche isto: escolha à mão. Nunca o repositório `aurora`: com acesso a
     ele, a chave poderia mudar o próprio app publicado.
   - **Permissions:** "Contents" com leitura e escrita. Se "Metadata" aparecer como só
     leitura, deixe. Nenhuma outra.
3. Toque em "Generate token" e copie a chave, que começa com `github_pat_`. Ela só aparece
   uma vez.
4. Abra o Aurora no mesmo aparelho (o app da tela de início, no celular). Em Mais,
   "Sincronização", cole a chave, dê um nome ao aparelho e toque em "Ligar sincronização".
   O nome aparece no histórico do aurora-dados, em cada gravação.
5. Saia da conta do GitHub no navegador do aparelho.

A chave não passa por e-mail, mensagem nem conversa com ninguém, nem com o Claude: é
criada e colada no mesmo aparelho. O app recusa chave clássica (`ghp_`), que alcança todos
os repositórios da conta.

Na primeira vez, o app junta o que o aparelho já tinha ao que está no GitHub: nada se
perde.

### Renovar todo ano

A chave vale 365 dias. Quando vencer, o app avisa em Mais: "O GitHub recusou a chave: ela
venceu, foi cancelada ou não foi colada inteira." As alterações continuam guardadas no
aparelho e vão quando a sincronização voltar. Para renovar:

1. Crie uma chave nova para o aparelho, como acima.
2. No Aurora, em Mais, "Desligar neste aparelho" e "Desligar". O que está no aparelho fica.
3. Cole a chave nova, com o mesmo nome de aparelho, e "Ligar sincronização".
4. Apague a chave vencida em https://github.com/settings/personal-access-tokens.

### Aparelho perdido ou trocado

Em https://github.com/settings/personal-access-tokens, abra a chave daquele aparelho e
apague-a. Os outros aparelhos continuam sincronizando. No aparelho novo, crie uma chave nova.

### Desfazer algo que chegou errado

Cada sincronização é um registro no histórico do aurora-dados, com o nome do aparelho, e a
tela de sincronização lista o que chegou de outro aparelho. Voltar o arquivo a uma versão
antiga **não desfaz**: os aparelhos juntam o que têm ao que está lá e devolvem as
alterações. Desfaça pelo app, em "Histórico" ou "Voltar ao original" da receita; a correção
vai para os outros aparelhos como qualquer alteração.

### Avisos que pedem você

- "O repositório aurora-dados está público": o app não liga. Volte o repositório a privado
  (Settings do aurora-dados, no fim da página).
- "O arquivo de dados no GitHub não se lê": alguém mexeu no `aurora.json` à mão, ou ele se
  estragou. O app não grava por cima. Volte o arquivo à última versão boa pelo histórico do
  aurora-dados.
- "Os dados passaram do limite da sincronização (2 MB)": o registro de alterações cresceu
  além do previsto. Nada se perde no aparelho; é preciso mudar o app (aumentar o limite ou
  resumir o histórico).

### O que nunca fazer

- Dar à chave acesso a outro repositório, ou permissão além de "Contents".
- Tornar o aurora-dados público: ele traz o perfil do médico e os textos salvos.
- Ligar a sincronização num computador compartilhado, como o do consultório da UPA. A chave
  fica no navegador, e quem usar o computador depois poderia pegá-la ou mudar as receitas.
  Ali, use o app sem sincronização.
- Publicar outro site na conta dev-bfam do GitHub Pages antes de mudar o Aurora para um
  domínio próprio. O endereço `dev-bfam.github.io` é o mesmo para todos os sites da conta,
  e outro site ali poderia ler a chave guardada no aparelho (D26, D28).
