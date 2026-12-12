export const SECTIONS = ['plantao', 'receitas', 'calculos', 'documentos', 'mais'] as const

export type Section = (typeof SECTIONS)[number]
export type Route = { section: Section; id?: string }

const DEFAULT_SECTION: Section = 'plantao'

export function parseRoute(hash: string): Route {
  const [section, rawId] = hash.replace(/^#\/?/, '').split('/')
  if (!isSection(section)) return { section: DEFAULT_SECTION }
  const id = safeDecode(rawId)
  return id ? { section, id } : { section }
}

export function routeHref(route: Route): string {
  return '#/' + route.section + (route.id ? '/' + encodeURIComponent(route.id) : '')
}

function isSection(value: string | undefined): value is Section {
  return SECTIONS.includes(value as Section)
}

function safeDecode(value: string | undefined): string | undefined {
  if (!value) return undefined
  try {
    return decodeURIComponent(value)
  } catch {
    return undefined
  }
}
