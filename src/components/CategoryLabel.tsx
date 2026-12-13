import type { Prescription } from '../data/types'

const ROUTE_COLOR: Record<string, string> = {
  VO: 'text-ciano',
  IM: 'text-ambar',
  IV: 'text-violeta',
  Inalatória: 'text-violeta',
  Tópica: 'text-verde',
  Emergência: 'text-rosa',
}

function categoryColor(p: Prescription, mine: boolean): string {
  if (mine) return ROUTE_COLOR.VO ?? ''
  return (p.route && ROUTE_COLOR[p.route]) || ''
}

export function CategoryLabel({ prescription: p, mine }: { prescription: Prescription; mine: boolean }) {
  return <span className={categoryColor(p, mine)}>{p.category}</span>
}
