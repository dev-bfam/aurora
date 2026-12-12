# Levantamento do original

O que o MedDeck (github.com/igorsregatieri-collab/plantao, lido em 2026-12-12) tem e que
precisa existir no Aurora. É a lista que garante que nada ficou para trás: um item só é
marcado quando está no ar e foi conferido contra o original.

## Conteúdo

| Parte | Quantidade no original | Situação |
|---|---|---|
| Receitas de adulto (`DATA_RX`): para o pronto-socorro (IV/IM) e para casa, por categoria e CID | 41, em 11 categorias | a migrar |
| Receitas de pediatria (`DATA_PED`): dose por peso (mg/kg, concentração, frequência, dose máxima) | 47, em 9 categorias | a migrar |
| Condutas da usuária (`MINHAS`): texto pronto para copiar | 83, em 37 categorias | a migrar |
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

## Fica de fora, de propósito

- A troca de usuários com senha escrita no código, e a sincronização pelo Google Apps
  Script (D9).
