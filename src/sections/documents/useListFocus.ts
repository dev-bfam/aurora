import { useEffect, useRef, useState } from 'react'

export function useListFocus<T extends HTMLElement>() {
  const items = useRef<(T | null)[]>([])
  const fallback = useRef<HTMLButtonElement>(null)
  const [target, setTarget] = useState<number | null>(null)

  useEffect(() => {
    if (target === null) return
    ;(items.current[target] ?? fallback.current)?.focus()
    setTarget(null)
  }, [target])

  return {
    itemRef: (index: number) => (el: T | null) => {
      items.current[index] = el
    },
    fallback,
    focusAdded: (newLength: number) => setTarget(newLength - 1),
    focusAfterRemoving: (index: number, newLength: number) => setTarget(newLength ? Math.min(index, newLength - 1) : -1),
  }
}
