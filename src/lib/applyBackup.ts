import type { BackupData } from './backup'
import { mergeIncoming } from './editsStore'
import { favoritesStore } from './favorites'
import { mergeOrder, orderStore } from './order'
import { mergeSaved, savedItems } from './savedItems'

export function applyBackup(data: BackupData): { edits: boolean; missed: string[] } {
  if (!mergeIncoming(data.edits)) return { edits: false, missed: [] }
  const parts: [string, boolean][] = [
    ['as favoritas', favoritesStore.update((ids) => [...ids, ...data.favorites])],
    ['os itens salvos', savedItems.update((items) => mergeSaved(items, data.saved))],
    ['a ordem', orderStore.update((orders) => mergeOrder(orders, data.order))],
  ]
  return { edits: true, missed: parts.filter(([, saved]) => !saved).map(([name]) => name) }
}
