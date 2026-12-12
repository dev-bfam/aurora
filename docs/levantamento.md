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
| Anafilaxia pediátrica | a migrar |
| Crise de asma pediátrica | a migrar |
| Gasometria arterial | a migrar |
| Sequência rápida de intubação (IOT) | a migrar |
| Gotejamento de soro | a migrar |
| Noradrenalina | a migrar |
| Dobutamina | a migrar |
| Fentanil contínuo | a migrar |
| Midazolam contínuo | a migrar |
| Superfície corporal | a migrar |
| Clearance de creatinina | a migrar |
| IMC | a migrar |
| Parkland (queimadura) | a migrar |
| Déficit de água livre | a migrar |
| Correção de sódio | a migrar |
| Anion gap | a migrar |
| Transfusão (Hb) | a migrar |
| Correção de cálcio (albumina) | a migrar |
| Divisão de plantão | a migrar |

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

## Fica de fora, de propósito

- A troca de usuários com senha escrita no código, e a sincronização pelo Google Apps
  Script (D9).
