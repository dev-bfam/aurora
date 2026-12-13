import { useSyncExternalStore } from 'react'
import { readItem, writeItem } from './storage'

type StoredValue<T> = {
  use: () => T
  read: () => T
  update: (change: (value: T) => T) => boolean
  subscribe: (listener: () => void) => () => void
}

// Valor pequeno do aparelho (favoritos, salvos, ordem, perfil, estado da sincronização). Toda gravação parte do que está
// guardado agora, e não do que esta janela leu antes: outra janela aberta pode ter salvo no
// meio. O que entra e o que sai passam pela mesma limpeza.
export function storedValue<T>(key: string, clean: (value: unknown) => T): StoredValue<T> {
  let current: T | null = null
  const listeners = new Set<() => void>()

  function load(): T {
    const raw = readItem(key)
    try {
      return clean(raw === null ? null : JSON.parse(raw))
    } catch (error) {
      console.error(`"${key}" ilegível no aparelho; começando vazio.`, error)
      return clean(null)
    }
  }

  function read(): T {
    current ??= load()
    return current
  }

  function notify() {
    for (const listener of listeners) listener()
  }

  function subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }

  function update(change: (value: T) => T): boolean {
    const next = clean(change(load()))
    if (!writeItem(key, JSON.stringify(next))) return false
    current = next
    notify()
    return true
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (event) => {
      if (event.key !== null && event.key !== key) return
      current = null
      notify()
    })
  }

  return { use: () => useSyncExternalStore(subscribe, read), read, update, subscribe }
}
