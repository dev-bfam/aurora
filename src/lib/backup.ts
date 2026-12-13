import { parseEdits } from '../domain/contentRules'
import type { Edits } from '../domain/edits'
import { twoDigits } from '../domain/numbers'
import { cleanFavorites } from './favorites'
import { cleanProfile, type Profile } from './profile'
import { cleanOrder, type Orders } from './order'
import { cleanSaved, type SavedItems } from './savedItems'

export type BackupData = { edits: Edits; profile: Profile; favorites: readonly string[]; saved: SavedItems; order: Orders }

export const BACKUP_MAX_BYTES = 2_000_000

export function backupFile(data: BackupData, now: Date): { name: string; text: string } {
  const day = `${now.getFullYear()}-${twoDigits(now.getMonth() + 1)}-${twoDigits(now.getDate())}`
  const text = JSON.stringify({ app: 'aurora', version: 1, exportedAt: now.toISOString(), ...data })
  return { name: `aurora-copia-${day}.json`, text }
}

// O arquivo pode ter vindo de qualquer lugar: só entra se for uma cópia do Aurora inteira e
// válida; uma receita estragada recusa o arquivo todo, para nada entrar pela metade.
export function readBackup(text: string): BackupData | null {
  if (text.length > BACKUP_MAX_BYTES) return null
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch (error) {
    console.error('O arquivo escolhido não é uma cópia do Aurora.', error)
    return null
  }
  if (typeof data !== 'object' || data === null) return null
  const file = data as Record<string, unknown>
  if (file.app !== 'aurora' || file.version !== 1) return null
  const edits = parseEdits(file.edits)
  return edits ? { edits, profile: cleanProfile(file.profile), favorites: cleanFavorites(file.favorites), saved: cleanSaved(file.saved), order: cleanOrder(file.order) } : null
}
