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
| Trocas rápidas em Minhas: GECA pediátrico (ondansetrona → bromoprida) e IVAS | 2 | a migrar |
| Minhas pediátricas: o original refaz o texto pelo peso digitado antes de copiar | a contar | a migrar |
| Mapa de CID (`CID_MAP`) | 15 grupos | a migrar |
| Protocolos de insulina (`INSULINA_PROTOCOLOS`) | a contar | a migrar |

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

CHA₂DS₂-VASc, Wells (TEP), Wells (TVP), qSOFA, Alvarado, NEWS2, CURB-65, Glasgow
(resumo), HAS-BLED, Child-Pugh, Ranson, CIWA-Ar, Rockall. São 13, todos a migrar.

## Ferramentas

| Ferramenta | Situação |
|---|---|
| Montar receita a partir de itens marcados, copiar e imprimir | a migrar |
| Prescrição hospitalar (internação) | a migrar |
| Atestado médico (nome, CPF, CID, dias) | a migrar; os dados do paciente ficam só no aparelho (D5) |
| Modelos de anamnese e de exame físico | a migrar |
| Modelos de conduta da usuária | a migrar; entra no editor (etapa 2) |
| Perfil do médico para o cabeçalho impresso | a migrar; fica só no aparelho |
| Histórico das últimas receitas | a migrar; vira o histórico de pacientes (D5) |
| Favoritos e ordem das categorias | a migrar |
| Busca de medicamento em fontes externas (Whitebook, WeMEDS, Bulário ANVISA, Medscape, Drugs.com, Google) | a migrar |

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

## Fica de fora, de propósito

- A troca de usuários com senha escrita no código, e a sincronização pelo Google Apps
  Script (D9).
