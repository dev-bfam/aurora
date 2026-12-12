// Ponte da etapa 1: lê as listas de dados do index.html do MedDeck sem executar o código
// dele (JSON5 só interpreta dados) e grava em src/data/. Sai do repositório quando a
// migração estiver conferida (CLAUDE.md, 4.1).
// Uso: node scripts/migrate-from-meddeck.mjs <caminho do index.html do original> [--survey]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import JSON5 from 'json5'

const [, , sourcePath, mode] = process.argv
if (!sourcePath) throw new Error('Informe o caminho do index.html do MedDeck')
const html = readFileSync(sourcePath, 'utf8')

export function extractLiteral(source, constName) {
  const start = source.search(new RegExp(`(const|let|var)\\s+${constName}\\s*=\\s*[\\[{]`))
  if (start < 0) throw new Error(`${constName} não encontrado`)
  const open = source.slice(start).search(/[[{]/) + start
  let depth = 0
  let quote = null
  for (let i = open; i < source.length; i++) {
    const ch = source[i]
    const next = source[i + 1]
    if (quote) {
      if (ch === '\\') i++
      else if (ch === quote) quote = null
      continue
    }
    if (ch === '/' && next === '/') { i = source.indexOf('\n', i); continue }
    if (ch === '/' && next === '*') { i = source.indexOf('*/', i) + 1; continue }
    if (ch === "'" || ch === '"' || ch === '`') { quote = ch; continue }
    if (ch === '[' || ch === '{') depth++
    if (ch === ']' || ch === '}') depth--
    if (depth === 0) return source.slice(open, i + 1)
  }
  throw new Error(`${constName} não termina`)
}

const read = (name) => JSON5.parse(extractLiteral(html, name))

if (mode === '--survey') {
  for (const name of ['DATA_RX', 'DATA_PED', 'MINHAS', 'CID_MAP', 'INSULINA_PROTOCOLOS', 'SCORES']) {
    try {
      const data = read(name)
      const items = Array.isArray(data) ? data : Object.values(data)
      const keys = new Map()
      const walk = (obj, prefix) => {
        for (const [k, v] of Object.entries(obj)) {
          const path = prefix + k
          keys.set(path, (keys.get(path) ?? 0) + 1)
          if (Array.isArray(v)) v.forEach((x) => x && typeof x === 'object' && walk(x, path + '[].'))
        }
      }
      items.forEach((it) => it && typeof it === 'object' && walk(it, ''))
      console.log(`\n${name}: ${items.length} itens`)
      for (const [k, n] of keys) console.log(`  ${k}: ${n}`)
    } catch (err) {
      console.log(`\n${name}: NÃO LIDO — ${err.message.slice(0, 160)}`)
    }
  }
  process.exit(0)
}

const ROUTES = { 'tag-vo': 'VO', 'tag-iv': 'IV', 'tag-im': 'IM', 'tag-inal': 'Inalatória', 'tag-top': 'Tópica', 'tag-emerg': 'Emergência' }
const items = (list) => (list ?? []).map(({ n, p }) => ({ drug: n, directions: p }))
const header = (it) => ({
  id: it.id,
  category: it.cat,
  title: it.title,
  ...(it.cid && { cid: it.cid }),
  ...(it.tag && { tag: it.tag }),
  ...(it.tagClass && { route: ROUTES[it.tagClass] }),
})
const structured = (it) => ({ ...header(it), emergency: items(it.ps), home: items(it.casa) })

const adult = read('DATA_RX').map(structured)
const mine = read('MINHAS').map((it) => (it.rx !== undefined ? { ...header(it), text: it.rx } : structured(it)))
const pediatric = read('DATA_PED').map((it) => ({
  ...header(it),
  doses: it.doses.map((d) => ({
    drug: d.med, mgPerKg: d.mgkg, mgPerMl: d.conc, unit: d.unit, frequency: d.freq, maxMg: d.max, notes: d.obs,
  })),
}))

mkdirSync('src/data', { recursive: true })
for (const [file, data] of [['adult.json', adult], ['mine.json', mine], ['pediatric.json', pediatric]]) {
  writeFileSync(`src/data/${file}`, JSON.stringify(data, null, 2) + '\n')
  console.log(`src/data/${file}: ${data.length} itens`)
}
