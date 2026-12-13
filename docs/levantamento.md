# Levantamento do original

O que o MedDeck (github.com/igorsregatieri-collab/plantao, lido em 2026-12-12) tem e que
precisa existir no Aurora. É a lista que garante que nada ficou para trás: um item só é
marcado quando está no ar e foi conferido contra o original.

## Conteúdo

| Parte | Quantidade no original | Situação |
|---|---|---|
| Receitas de adulto (`DATA_RX`): para o pronto-socorro (IV/IM) e para casa, por categoria e CID | 41, em 11 categorias | no ar; falta a usuária conferir |
| Receitas de pediatria (`DATA_PED`): dose por peso (mg/kg, concentração, frequência, dose máxima) | 47, em 9 categorias | no ar; falta a usuária conferir e revisar a lista abaixo |
| Minhas (`MINHAS`): 68 textos prontos e 15 receitas no formato de adulto | 83, em 37 categorias | no ar; falta a usuária conferir |
| Trocas rápidas em Minhas: GECA pediátrico (ondansetrona → bromoprida) e IVAS pediátrico (cetoprofeno → predisim) | 2 | no ar (D20); texto conferido por teste |
| Minhas pediátricas: o original refaz o texto pelo peso digitado antes de copiar | 15 textos com campo de peso, 12 remédios com regra | no ar (D20); conferido contra o original em 8.092 combinações de texto e peso |
| Editar o texto de uma receita das Minhas antes de copiar ou imprimir, sem salvar | 1 | no ar (D22) |
| Lista de CID-10 do atestado (`CID_DB`) | 322 códigos | no ar (D21) |
| Mapa de CID por categoria (`CID_MAP`), que preenche o atestado junto da receita | 25 categorias | no ar (D22) |
| Protocolos de insulina (`INSULINA_PROTOCOLOS`) | 3 protocolos, 7 faixas cada | no ar (D23) |

## Calculadoras

Cada uma ganha teste automático que compara o resultado com o do original.

| Calculadora | Situação |
|---|---|
| Anafilaxia pediátrica | no ar; conferida por teste |
| Crise de asma pediátrica | no ar; conferida por teste |
| Gasometria arterial | no ar; conferida por teste |
| Sequência rápida de intubação (IOT) | no ar; conferida por teste |
| Gotejamento de soro | no ar; conferida por teste |
| Noradrenalina | no ar; conferida por teste |
| Dobutamina | no ar; conferida por teste |
| Fentanil contínuo | no ar; conferida por teste |
| Midazolam contínuo | no ar; conferida por teste |
| Superfície corporal | no ar; conferida por teste |
| Clearance de creatinina | no ar; conferida por teste |
| IMC | no ar; conferida por teste |
| Parkland (queimadura) | no ar; conferida por teste |
| Déficit de água livre | no ar; conferida por teste |
| Correção de sódio | no ar; conferida por teste |
| Anion gap | no ar; conferida por teste |
| Transfusão (Hb) | no ar; conferida por teste |
| Correção de cálcio (albumina) | no ar; conferida por teste |
| Divisão de plantão | no ar; conferida por teste |

## Escores

Os 13 estão no ar, em Cálculos → Escores, cada um conferido por teste: CHA₂DS₂-VASc,
Wells (TEP), Wells (TVP), qSOFA, Alvarado, NEWS2, CURB-65, Glasgow (resumo), HAS-BLED,
Child-Pugh, Ranson, CIWA-Ar e Rockall. Textos, faixas e cores do resultado são os do
original. Em cinco deles a forma de pontuar mudou (D15); estão na lista de revisão abaixo.

## Ferramentas

| Ferramenta | Situação |
|---|---|
| Imprimir uma receita (Minhas e a parte "para casa" das de adulto), com atestado junto | no ar (D22) |
| Juntar receitas inteiras num texto só para copiar ou imprimir ("prescrição combinada") | fica de fora: no original não chega à tela (D25) |
| Prescrição hospitalar (internação) | no ar, na aba Documentos (D23), com a busca de medicação (D24); "Salvar" em cada antibiótico e item adicional, com "Meus salvos" (D27) |
| Atestado médico (nome, CPF, CID, dias) | no ar, na aba Documentos (D21); nada do paciente é guardado (D18) |
| Exame físico: textos "Simples" e "Completa" e o gerador "Cirurgia" | no ar, na tela Plantão (D17); o texto gerado conferido por teste |
| Modelos de anamnese criados pela usuária | no ar: no original ficavam ao lado de Simples, Completa e Cirurgia, barra que aqui é o Exame físico (D17); "+ Novo modelo" ali (D27) |
| Modelos de conduta da usuária | no ar: "+ Novo modelo", "Alterar" e "Apagar" em Conduta, na tela Plantão (D27) |
| Perfil do médico para o cabeçalho impresso | no ar, na aba Mais (D21); fica só no aparelho |
| Tema escuro ou claro | no ar, na aba Mais (D21); fica só no aparelho |
| Histórico das últimas receitas | fica de fora: nada do atendimento é guardado (D18) |
| Atalhos de doença no topo da lista (`diag-bar`) | no ar: as categorias viraram botões à vista (D17) |
| Favoritos | no ar, em todas as listas de receitas (D24); ficam guardados no aparelho |
| Ordem das categorias e dos escores (arrastar) | no ar, em Mais, "Ordem", com "Subir" e "Descer" em vez de arrastar (D27) |
| Ordem das calculadoras (arrastar) | no ar, em Mais, "Ordem", por grupo de calculadoras (D27) |
| Ordem das abas (arrastar) | fica de fora: a ordem segue o trabalho dela (D17) e os atalhos Alt+1 a Alt+5 |
| Editor: criar conduta livre (título, categoria, texto) | no ar: "+ Nova receita" em cada lista, já na lista certa (D26) |
| Alterar e apagar as receitas prontas | no ar (D26); no original não dava |
| Salvar em Minhas a receita editada para copiar | no ar: "Salvar como nova em Minhas" (D27) |
| Exportar e importar JSON | no ar, em Mais (D26); importar junta em vez de substituir |
| "Apagar todas" e "Enviar TODAS para Minhas" do editor | fica de fora (D26) |
| Exames físicos criados pela usuária | no ar: "+ Novo modelo", e "Alterar" e "Apagar" em Simples e Completa; o gerador Cirurgia continua no código (D27) |
| Busca de medicação no banco do app (`buscarMed`) | no ar, na lupa do topo e no "Buscar med" da prescrição hospitalar (D24) |
| Busca de medicação em fontes externas (Whitebook, WeMeds, Bulário Anvisa, Medscape, Google) | no ar, na mesma janela (D24). O endereço do Drugs.com existia no código do original, mas sem botão; ficou de fora |
| Atalhos de teclado: "/" vai para a busca, Esc limpa a busca, Alt+1 a Alt+5 trocam de seção | no ar (D24) |
| Atalho "T" para trocar o tema | fica de fora (D24): uma tecla sem querer mudaria a tela inteira; o tema fica em Mais |

## Para a usuária revisar: pediatria

Nestas receitas, a dose máxima usada no cálculo difere do que a nota da própria receita
diz. Isso já acontece no MedDeck. O Aurora reproduz a conta do original sem mudar nada e
mostra a nota ao lado. Só a usuária decide qual dos dois está certo.

| Id | Receita | Teto no cálculo | O que a nota diz | Exemplo com 40 kg |
|---|---|---|---|---|
| ped7 | Dipirona gotas 500 mg/ml | 1000 mg | "Máx 200mg ou 20 gotas/dose" | 40 gotas |
| ped9 | Ibuprofeno gotas 50 mg/ml | 400 mg | "Máx 35 gotas/dose" | 112 gotas |
| ped22 | Hidroxizina solução 2 mg/ml | sem teto | "Máx 2mg…" | 14,0 ml |
| ped29 | Adrenalina IM, anafilaxia 1 mg/ml | 0,5 mg | "Máx 0,3mg" | 0,4 ml |
| ped33 | Cetamina 50 mg/ml | sem teto | "Máx 13mg…" | 1,2 ml |
| ped41 | Cefaclor suspensão 250 mg/5 ml | 500 mg por dose | "Máx 1g/dia" | 10,0 ml por dose |

Também a conferir: a conta das gotas supõe **20 gotas por ml em todos os frascos**, como no
original.

## Para a usuária revisar: calculadoras

**Primeiro, o mais urgente: alfentanila na IOT.** O original calcula o volume para
55,4 mcg/mL. A apresentação usual é 0,5 mg/mL (500 mcg/mL). Se a ampola do hospital for
essa, o volume na tela está **dez vezes maior** (com 70 kg, 12,6–37,9 mL em vez de
1,3–3,9 mL). O Aurora manteve o número, porque é conteúdo dela, mas avisa no próprio
resultado para conferir a ampola. Ela precisa dizer qual concentração usa.

Nos três primeiros itens da tabela, o erro é de conta do original, não de conduta. Neles,
o Aurora não repete o número errado (D14). Os outros seguem iguais ao original, e só ela
decide se mudam.

| Calculadora | No original | No Aurora | O que ela decide |
|---|---|---|---|
| Transfusão | Por erro de arredondamento do computador, uma diferença exata de 1 g/dL pedia 2 CH (por exemplo, de 7,3 para 8,3) | Pede 1 CH | Nada; é só para ela saber |
| Crise de asma, MgSO₄ | Mostrava a dose ÷ 100 em mL "diluído a 10 mg/mL"; com 20 kg, 10 mL para 1000 mg. A 10 mg/mL, seriam 100 mL | Mostra o volume da ampola a 50% (dose ÷ 500; com 20 kg, 2,0 mL) e "diluir em SF — infundir em 20 min", sem volume final | Qual diluição usa e se quer o volume diluído na tela |
| Gasometria, ânion gap | "Ânion Gap estimado: ~(Na − HCO₃ − 24)", que dá ~92 para valores normais | Mostra o ânion gap só quando o cloro é informado, pela mesma conta da calculadora de AG | Se o campo de cloro na gasometria serve |
| Anafilaxia, via da adrenalina | Tinha o campo "Via de adrenalina" (IM ou EV), mas a escolha não mudava nada no resultado | O campo saiu | Se quer a dose EV do choque refratário, e qual |
| Gasometria, PaFi | Abaixo de 200, "SDRA grave"; abaixo de 300, "SDRA moderada"; abaixo de 400, "comprometida" | Igual | Se quer as faixas de Berlim (até 100 grave, até 200 moderada, até 300 leve) |
| Fentanil contínuo, texto da diluição | "10 amp (500mcg) puro = 10ml": 500 mcg é uma ampola de 10 mL, não dez | Igual; a conta usa 5 e 50 mcg/mL e fecha | Como quer o texto |
| Arredondamento nas bordas | A faixa usa o valor sem arredondar. Clearance de 14,6 aparece como "15 ml/min" com "G5", e PaFi de 199,6 aparece como "200 — SDRA grave". Em pesos de 1 a 2 kg, alguns volumes saem "0,0 mL" | Igual | Se quer mais casas decimais nesses casos |

## Para a usuária revisar: escores

Nos cinco primeiros, o original não conseguia dar o total certo do instrumento, e o
Aurora pontua como o instrumento publicado (D15). As faixas e os textos do resultado
continuam os dela.

| Escore | No original | No Aurora | O que ela decide |
|---|---|---|---|
| Glasgow | Caixas de marcar sem a opção "nenhuma" (1 ponto): ausência de resposta valia 0, e dava para marcar duas respostas do mesmo grupo. Olhos espontâneos, verbal nenhuma e motor obedece davam 10 | Uma escolha por grupo, com "Nenhuma"; o total só sai com os três marcados. O mesmo caso dá 11 | Nada; é só para ela saber |
| Child-Pugh | Cada item alterado somava 2, fosse grau 2 ou 3. Só a bilirrubina entre 2 e 3 já dava 7, Child B | Cada parâmetro vale 1, 2 ou 3. O mesmo caso dá 6, Child A | Nada; é só para ela saber |
| CIWA-Ar | Cada item marcado somava 4 (desorientação, 2), embora o rótulo diga de 0 a 7 | Cada item tem escolha de 0 a 7 (desorientação, 0 a 4) | Nada; é só para ela saber |
| NEWS2 | Faixas juntas ("FR 21–24 ou 9–11" valia 2) e faixas faltando: SatO₂ 94–95, PAS 101–110, FC 111–130, temperatura até 35 °C. FC 125 somava 0 | Faixas da escala 1 do NEWS2, uma escolha por parâmetro. FC 125 soma 2 | Nada; é só para ela saber |
| NEWS2, parâmetro isolado | Total abaixo de 5 era sempre "Baixo risco" | Acrescentado: com um parâmetro valendo 3, aparece "Baixo-médio risco: um parâmetro com 3 pontos — avaliação urgente", como recomenda o instrumento | Se quer manter esse aviso |
| Rockall | "FC ≥100 ou PAS <100" valia 1, e choque só com as duas juntas valia 2 | Sem choque 0; FC ≥100 com PAS ≥100 vale 1; PAS <100 vale 2, como no instrumento | Nada; é só para ela saber |
| CHA₂DS₂-VASc | As duas faixas de idade podiam ser marcadas juntas | Idade é uma escolha só | Nada; é só para ela saber |
| Abertura dos escores | Antes de mexer, mostrava "0 pontos" sem faixa | Nos escores de escolha (NEWS2, Glasgow, Child-Pugh, CIWA-Ar, Rockall, idade no CHA₂DS₂-VASc), nada vem marcado e o total só sai com tudo respondido. Nos de marcar, o total sai desde o início | Nada; é só para ela saber |
| Ordem dos escores | Dava para arrastar e mudar a ordem | Volta em Mais, "Ordem", com "Subir" e "Descer" (D27) | Nada |

Estes vêm iguais ao original; o revisor do Aurora levantou a dúvida, e só ela decide:

| Escore | Como está | A dúvida |
|---|---|---|
| CHA₂DS₂-VASc | A faixa não olha o sexo: mulher só com o ponto do sexo (1) vê "Considerar anticoagulação", e com mais um fator (2), "Anticoagulação indicada" | A própria descrição diz "≥3 (mulheres)". A diretriz europeia de 2024 passou a usar o CHA₂DS₂-VA, sem o sexo |
| Rockall | Até 2 baixo, 3 e 4 moderado, a partir de 5 alto | Na literatura, o corte mais citado é até 2 baixo e a partir de 8 alto |
| Ranson | A descrição diz "≥3 = grave", mas 3 e 4 aparecem como "Pancreatite moderada" | Qual dos dois vale |
| CURB-65 | "Ureia >50 mg/dL (>7 mmol/L)" | 7 mmol/L de ureia são cerca de 42 mg/dL |
| Child-Pugh | Child A com "sobrevida 95% em 1 ano" | A cifra mais citada é 100% |

Rótulos novos, escritos para o Aurora, que ela precisa aprovar: "Calculadoras" e
"Escores" nas abas de Cálculos; "Falta marcar: …" quando algum grupo está vazio; e o
texto de cada opção dos escores que viraram escolha (por exemplo, "Ao chamado",
"Nenhuma", "2,8–3,5", "Taquicardia (FC ≥100 e PAS ≥100)").

## Para a usuária revisar: exame físico e tela Plantão

| Ponto | No original | No Aurora | O que ela decide |
|---|---|---|---|
| Icterícia e cianose no gerador | O botão invertia: depois de um toque, a tela dizia "Anictérico(a)" e o texto copiado dizia "ICTÉRICO(A)" | Dois botões por achado (normal e alterado), e o texto copiado é o que está marcado | Nada; é só para ela saber |
| Fim da linha do abdome | Terminava com dois pontos ("PSOAS NEGATIVO..") | Um ponto só | Nada |
| Grafia dos textos | "Miióticas", "COARADA", "RPESERVADA", "COORDEÇÃO PERESERVADA", "DEFICTS", "Á PALPAÇÃO" | Iguais, porque é texto dela | Se quer corrigir |
| Texto que vai ser copiado | Só aparecia depois de colar | Aparece na tela, abaixo dos achados, antes de copiar | Nada |
| Limpar o exame | Só recarregando a página | Botão "Limpar" volta tudo ao normal | Nada |
| Categorias "GESTANTE" e "Gestante" nas Minhas | Duas categorias separadas: uma com os textos dela, outra com as receitas no formato de adulto | Iguais; agora, com as categorias em botões, as duas aparecem lado a lado | Se junta as duas |

Rótulos novos para aprovar: "Plantão" e "Documentos" na barra; "Conduta" como título;
"Temperatura" e "Consciência" como grupos separados (no original eram um só); "Limpar"
no exame; e "Categoria" acima dos botões de doença.

## Para a usuária revisar: dose das Minhas pelo peso

As contas são as do MedDeck. Onde o texto gerado ficava errado ou ambíguo, o Aurora
corrigiu; o resto ficou igual.

| Ponto | No original | No Aurora | O que ela decide |
|---|---|---|---|
| "POR KG" depois da conta | Com 12 kg, "TOMAR 1 GOTAS POR KG" virava "TOMAR 12 GOTAS POR KG", que dá para ler como 144 gotas (GECA pediátrico, dipirona e bromoprida) | Vira "TOMAR 12 GOTAS" | Nada |
| Ondansetrona no GECA pediátrico | O texto traz duas faixas ("≤15KG: 5 ML" e ">15KG: 10 ML"), e o peso reescrevia as duas com o mesmo número: com 12 kg, ">15KG: TOMAR 5 ML" | As linhas de faixa ficam como ela escreveu | Conferir as faixas: 5 ml são 4 mg e 10 ml são 8 mg (frasco de 4 mg/5 ml) |
| Bactrim no "ITU — BACTRIM (PED)" | A conta é 0,5 ml/kg, que serve ao frasco de 200 + 40 mg/5 ml. Esta receita usa o frasco de 400 + 80 mg/5 ml, e a mesma conta dá o dobro de remédio por dose | Esta receita não é recalculada; aparece o aviso "Esta receita não tem cálculo automático pelo peso" | **Conferir a dose e o frasco** |
| Cefalexina (PED) | O texto diz "TOMAR 5 NML"; por causa do "N", o peso não muda nada | Igual | Se corrige para "5 ML" (aí o peso passa a calcular) |
| Remédio sem regra depois de um com regra | Herdava a conta do anterior | Não herda. Nenhum texto atual muda por isso; vale para os que ela criar no editor | Nada |
| Número com casa decimal | "4.5 ML", com ponto | "4,5 ML", com vírgula | Nada |
| Campo de peso em "ORTOPEDICO — ARTICULAR" | Aparecia, porque o nome tem "PED" no meio | Não aparece | Nada |
| Onde fica o peso | Um campo em cada receita, que some ao fechar | Igual; nada é guardado (D18) | Nada |
| Dose máxima | Só a dipirona para (40 gotas). As outras contas crescem sem limite: com 45 kg, o Bactrim (PED) dá 22,5 ml por dose; com 70 kg, a azitromicina dá 17,5 ml por dia | Iguais; acima de 40 kg aparece o aviso "Acima de 40 kg, confira cada dose" | **Se quer um teto em cada remédio** |
| Peso mínimo | Aceitava qualquer número; com 0,4 kg saía "TOMAR 0 GOTAS" | Abaixo de 1 kg, o campo mostra erro e o texto não muda | Nada |
| "IVAS — NIMESULIDA" e "IVAS — COM PREDISIM" | Receitas de adulto, em comprimido, que ganham o campo de peso só por causa do xarope Seki. Com peso de criança, só a linha do Seki muda | Igual | Se essas duas devem ter o campo de peso |
| Loratadina PED com exatamente 30 kg | O cabeçalho diz "ABAIXO DE 30 KG 5 ML", e a conta dá 5 ml até 30 kg, inclusive | Igual | Qual vale em 30 kg |

Rótulos novos para aprovar: "Substituir ondansetrona por bromoprida" e "Substituir
cetoprofeno por predisim" (no original eram em maiúsculas, e o botão trocava de nome
quando ligado; aqui o nome fica e o botão fica marcado), "Esta receita não tem
cálculo automático pelo peso." e "Acima de 40 kg, confira cada dose: nestas contas, só a
dipirona tem dose máxima."

## Rótulos novos dos Documentos e de Mais, para aprovar

Os rótulos do formulário são os do original. São novos: "Nada do paciente fica guardado:
ao fechar o app, o formulário some."; "Escolhendo da lista, na folha sai só o código.";
"Informe os dias: um número inteiro de 1 a 365."; "Informe uma data de início válida."; "A
assinatura e o cabeçalho vêm do perfil do médico, ainda vazio." com o link "Preencher em
Mais"; "Aparece no que for impresso. Fica salvo só neste aparelho."; "Tema", "Escuro" e
"Claro"; e, no peso das Minhas, "Peso inválido: use um número de 1 a 200."

Na impressão da receita, os rótulos da janela são os do original ("Nome do paciente",
"Prescrição — edite se precisar", "Gerar atestado médico junto", "Dias de afastamento",
"CID-10 (opcional)", "Cancelar" e "Imprimir"). São novos: o título "Imprimir receita" com o
nome da receita embaixo, e, na receita aberta, "Descartar edição" e "Texto editado, só
para esta vez".

Na prescrição hospitalar, os textos, as listas e os exemplos dentro dos campos são os do
original, sem os emojis. Os exemplos que pareciam um valor já preenchido ("500", "6" e
"70", no volume, no tempo e no peso) ficaram de fora. São novos: as abas "Atestado" e
"Prescrição hospitalar"; "Dieta, escrita livremente"; "Protocolo"; "Aditivos"; "Remover"
no lugar do "✕"; e "Nenhuma prescrição preenchida." (no original era uma janela de
alerta).

Na busca de medicação, os textos são os do original, incluindo o exemplo dentro do campo.
São novos: o nome do campo, "Medicação"; a contagem "N resultados"; "Fechar" no lugar do
"✕"; e "Copiar" e "Inserir", que no original eram "copiar" e "+ inserir". Nos favoritos, a
categoria se chama "Favoritos", como no original, sem a estrela; é novo o aviso da lista
vazia, "Nenhuma favorita nesta lista ainda. Toque na estrela ao lado de uma receita para
marcá-la."

## Rótulos novos do editor, para aprovar

O editor do original só tinha "Título", "Categoria", "Prescrição (livre)", "Salvar no
editor", "Cancelar", "Exportar JSON" e "Importar JSON". No Aurora, todos os rótulos do
editor são novos:

- Na receita aberta: "Alterar", "Histórico", "Voltar ao original", "Apagar", "Desfazer",
  "Alteração salva.", "Voltou ao original.", "Desfeito.", "Versão escolhida em uso.", e
  na linha da receita, "Alterada" e "Nova".
- No topo da lista: "Você apagou “(nome)”." e "“(nome)” ficou fora da lista mostrada.", com
  "Desfazer".
- No histórico: "Criada", "Alterada", "Apagada", "Voltou ao original", "em (data) às
  (hora)", "(em uso)", "Ver esta versão" e "Usar esta versão". Na versão da pediatria,
  cada número com o nome do campo, e "em branco" no que está vazio.
- No formulário: "Alterar: (nome)", "Nova receita", "+ Nova receita", "Nome", "Categoria",
  "CID (opcional)", "Texto", "Pronto-socorro (IV/IM)" e "Receita para casa" (os títulos da
  receita aberta), "Remédio (ex: Dipirona 1g)", "Como usar (ex: 1 cp de 6/6h)",
  "+ Adicionar remédio", "Remover", "Salvar", "Salvar mesmo assim" e "Cancelar".
- Na pediatria: "Remédio", "mg/kg por dose", "Concentração (mg/ml)", "Unidade" (com
  "gotas" no lugar de "gt"), "Frequência", "Dose máxima (mg)", "Observação", "Com 10 kg:
  (dose) por dose.", "Sem cálculo pelo peso: falta mg/kg.", "Sem cálculo pelo peso: falta
  a concentração.", "Sem cálculo pelo peso nesta unidade: só em ml, gotas ou mg.", "Deixe
  em branco o que não se aplica: sem mg/kg não há cálculo pelo peso, e sem dose máxima não
  há limite.", "Confira a dose antes de salvar:" e, embaixo, "(remédio), (campo): era
  (antes), ficou (depois)."
- Os avisos de erro: "Escreva o nome.", "Escolha ou escreva a categoria.", "Escreva o
  texto.", "Escreva o remédio.", "Ponha ao menos um remédio.", "Use só número, com vírgula
  no decimal (12,5) e sem ponto no milhar (1000), até 100000.", "Use até (N) caracteres.",
  "Não deu para guardar neste aparelho." e "Não deu para desfazer neste aparelho."
- Em Mais: "Suas edições", "Neste aparelho, entre receitas e modelos: (N) alterados, (N)
  novos e (N) apagados." (com "nenhum" no lugar do zero), "Nenhuma receita ou modelo
  alterado neste aparelho ainda.", "Apagados", o nome da lista entre parênteses ao lado de
  cada apagado, "Restaurar", "“(nome)” está de volta.", "Exportar cópia", "Importar cópia", o texto que explica a cópia, o aviso
  do iPhone, o aviso de edições que não deram para ler e as mensagens de cópia exportada,
  importada ou recusada.

Da segunda parte (D27), também para aprovar:

- Nos modelos do Plantão: "+ Novo modelo", "Novo modelo de exame físico", "Novo modelo de
  conduta" e "Nome do modelo".
- Na receita editada para copiar: "Salvar como nova em Minhas", "Nova receita em Minhas",
  "Ela fica guardada para os próximos atendimentos: tire do texto tudo o que for deste
  paciente.", "“(nome)” salva em Minhas." e, com o peso preenchido, "Para salvar como nova
  em Minhas, edite sem o peso: com ele, o texto traz a dose desta criança."
- Nas listas de receitas: "Não deu para guardar a favorita neste aparelho."
- Na importação da cópia, quando uma parte falha: "Não deu para guardar (as favoritas, os
  itens salvos e/ou a ordem)."
- Na prescrição hospitalar: "Salvar" em cada antibiótico e item adicional, "Meus salvos",
  "“Salvar” guarda o item neste aparelho para as próximas prescrições. Não salve nada do
  paciente.", "+ (item)", "Remover", "Desfazer", "Salvo neste aparelho: aparece em Meus
  salvos.", "Este item já está salvo.", "Escreva o item antes de salvar.", "Item longo
  demais para salvar: use até 300 caracteres.", "Limite de 50 salvos nesta lista: remova um
  para salvar outro.", "“(item)” saiu dos salvos." e "“(item)” voltou aos salvos." No
  original: o botão com disquete "Salvar para futuras prescrições", "MEUS SALVOS", "Este
  item já está salvo." e "Escreva o item antes de salvar." (os dois últimos ficaram iguais).
- Em Mais, "Ordem": "Escolha a lista e mude a ordem dos botões.",
  "Lista", os nomes das listas ("Categorias de Minhas", "Modelos de exame físico",
  "Calculadoras: (grupo)", "Escores"…), "Subir", "Descer", "Voltar à ordem original",
  "“(nome)” agora é o (N)º de (total)." e "Voltou à ordem original."

## Rótulos novos da sincronização, para aprovar

O original sincronizava pelo Google Apps Script, sem tela própria (D9). São novos, em Mais,
"Sincronização":

- Desligada: "Ligada, o que muda neste aparelho chega aos outros pelo GitHub: receitas,
  modelos, favoritas, itens salvos, ordem e perfil. A chave fica guardada neste aparelho.", "Chave de sincronização", "Nome deste aparelho" (com
  "celular" de exemplo), "Ligar sincronização" e "Ligando…".
- Ligada: "Ligada neste aparelho (“(nome)”).", "Última sincronização em (data) às (hora).",
  "Ainda não sincronizou.", "Sincronizando…", "Chegou de outro aparelho:" com a lista (o
  nome entre aspas; "(apagada)"; ou, em destaque, "(remédio), mg/kg: era (antes), ficou
  (depois). Confira."), "Entendi", "Sincronizar agora", "Desligar neste aparelho", "Desligar neste aparelho? O
  que já está aqui fica; para ligar de novo, precisa de uma chave.", "Desligar" e
  "Cancelar".
- Os avisos: chave clássica, chave em formato errado, nome do aparelho, chave recusada,
  chave que não alcança o aurora-dados, repositório público, sem internet, GitHub que não
  respondeu, arquivo do GitHub que não se lê, dados acima do limite, gravações ao mesmo
  tempo e dados deste aparelho que não deram para ler ou guardar. O texto de cada um está em `src/sections/more/SyncPanel.tsx`.

Mudaram, porque deixaram de ser verdade com a sincronização ligada: o texto do perfil
("Aparece no que for impresso. Fica neste aparelho e, com a sincronização ligada, vai para
os outros."), o texto da cópia em "Suas edições" ("Exporte uma cópia para guardar ou para
levar a um aparelho sem sincronização. …") e o da Ordem, que perdeu "Vale para este
aparelho."

## Fica de fora, de propósito

- A troca de usuários com senha escrita no código, e a sincronização pelo Google Apps
  Script (D9).
- A "prescrição combinada": no original, nenhum botão abre a barra dela (D25).
