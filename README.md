# Aurora

App de consulta para plantão médico: receitas, condutas, cálculos e documentos, no celular
e no computador, também sem internet.

## Onde estamos

- **Fase:** etapa 1 de 3, o app com todo o conteúdo do MedDeck, só para leitura e
  funcionando sem internet.
- **Último passo (2026-12-12):** os 13 escores do original estão no ar, em Cálculos →
  Escores, e a categoria de cada receita voltou a ter a cor do original, em tom pastel (D15,
  D16). Eles se somam às 19 calculadoras, cada uma com teste que fixa o resultado, e às
  171 receitas (Minhas 83, Adulto 41, Pediatria 47), que já tinham:
  - busca que ignora acento;
  - dose de pediatria pelo peso;
  - cópia no formato do original.
- **Próximo passo:** o Bruno decide a proposta feita a partir do retorno da usuária
  (2026-12-12): ela usa o app na UPA, com tempo contado, para copiar exame físico, conduta
  e receita, nessa ordem, e não guarda dado de paciente. A proposta põe o exame físico na
  frente e tira o histórico de pacientes. Depois, o resto da etapa 1:
  - conteúdo das Minhas: trocas GECA e IVAS, texto pediátrico pelo peso, CID e
    protocolos de insulina;
  - ferramentas: perfil do médico, atestado, prescrição hospitalar, impressão, modelos
    de anamnese e exame, favoritos e busca externa de medicamentos;
  - depois, o editor de receitas (etapa 2).
- **Pendências:**
  - **Urgente:** confirmar a concentração da alfentanila na IOT. Pode haver um erro de
    dez vezes no volume, herdado do original: depende da usuária.
  - Revisar as listas de [docs/levantamento.md](docs/levantamento.md): depende da
    usuária.
    - 6 receitas de pediatria em que o teto do cálculo difere da nota;
    - 7 pontos das calculadoras;
    - 9 pontos dos escores e 5 dúvidas herdadas do original, com os rótulos novos
      para aprovar.
  - Criar a chave de escrita da etapa 3: depende do Bruno, quando a etapa 3 começar.
  - Apagar `scripts/migrate-from-meddeck.mjs` e a dependência `json5` quando a
    migração do original terminar. Eles só servem para trazer os dados.

As três etapas e o porquê de cada escolha estão em [docs/decisoes.md](docs/decisoes.md).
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
