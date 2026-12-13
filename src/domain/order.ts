export function ordered<T>(items: readonly T[], order: readonly string[], keyOf: (item: T) => string): T[] {
  const position = new Map(order.map((key, i) => [key, i]))
  const placed = items.filter((item) => position.has(keyOf(item)))
  placed.sort((a, b) => (position.get(keyOf(a)) ?? 0) - (position.get(keyOf(b)) ?? 0))
  return [...placed, ...items.filter((item) => !position.has(keyOf(item)))]
}

export function moved(keys: readonly string[], index: number, step: -1 | 1): string[] {
  const next = [...keys]
  const target = index + step
  if (target < 0 || target >= next.length) return next
  ;[next[index], next[target]] = [next[target] as string, next[index] as string]
  return next
}
