import { isMine } from '../data/catalog'
import type { Prescription } from '../data/types'

const ROUTE_COLOR: Record<string, string> = {
  VO: 'text-ciano',
  IM: 'text-ambar',
  IV: 'text-violeta',
  Inalatória: 'text-violeta',
  Tópica: 'text-verde',
  Emergência: 'text-rosa',
}

function categoryColor(p: Prescription): string {
  if (isMine(p)) return ROUTE_COLOR.VO ?? ''
  return (p.route && ROUTE_COLOR[p.route]) || ''
}

export function CategoryLabel({ prescription: p }: { prescription: Prescription }) {
  return <span className={categoryColor(p)}>{p.category}</span>
}
