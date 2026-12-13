import { type Orders, orderOf, withOrder } from './order'
import type { Profile } from './profile'
import type { SavedItems } from './savedItems'

export type Shared = { favorites: readonly string[]; saved: SavedItems; order: Orders; profile: Profile }

// Junta o que está no GitHub com o que mudou neste aparelho desde a última sincronização (a
// base), como o Git. Somar os dois lados não serve: a favorita desmarcada aqui voltaria
// marcada vinda do outro aparelho. Sem base (primeira vez neste aparelho), soma, e nada se perde.
function mergeList(base: readonly string[] | null, local: readonly string[], remote: readonly string[]): string[] {
  const before = new Set(base ?? [])
  const now = new Set(local)
  const kept = remote.filter((x) => !before.has(x) || now.has(x))
  return [...kept, ...local.filter((x) => !before.has(x) && !kept.includes(x))]
}

function mergeOrders(base: Orders | null, local: Orders, remote: Orders): Orders {
  const keys = new Set([...(base ?? []), ...local, ...remote].map(([key]) => key))
  return [...keys].reduce<Orders>((result, key) => {
    const mine = orderOf(local, key)
    const changedHere = base ? mine.join('\n') !== orderOf(base, key).join('\n') : mine.length > 0
    return withOrder(result, key, changedHere ? mine : orderOf(remote, key))
  }, [])
}

const sameProfile = (a: Profile, b: Profile) => a.name === b.name && a.crm === b.crm && a.city === b.city && a.header === b.header
const filled = (p: Profile) => Boolean(p.name || p.crm || p.city || p.header)

export function mergeShared(base: Shared | null, local: Shared, remote: Shared): Shared {
  const localChanged = base ? !sameProfile(local.profile, base.profile) : filled(local.profile)
  return {
    favorites: mergeList(base?.favorites ?? null, local.favorites, remote.favorites),
    saved: {
      antibiotics: mergeList(base?.saved.antibiotics ?? null, local.saved.antibiotics, remote.saved.antibiotics),
      extras: mergeList(base?.saved.extras ?? null, local.saved.extras, remote.saved.extras),
    },
    order: mergeOrders(base?.order ?? null, local.order, remote.order),
    profile: localChanged ? local.profile : remote.profile,
  }
}
