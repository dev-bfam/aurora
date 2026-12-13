import { useMemo } from 'react'
import { ordered } from '../domain/order'
import { storedValue } from './storedValue'

type ListOrder = readonly [string, readonly string[]]
export type Orders = readonly ListOrder[]

const MAX_LISTS = 50
const MAX_ITEMS = 300
const isText = (value: unknown, max: number): value is string => typeof value === 'string' && value.length > 0 && value.length <= max

function cleanList(value: unknown): string[] {
  return Array.isArray(value) ? [...new Set(value.filter((v) => isText(v, 120)))].slice(0, MAX_ITEMS) : []
}

// Guardada como lista de pares, e não como objeto: o nome da lista vem do aparelho ou de
// arquivo, e um nome como "__proto__" numa chave de objeto mexeria em todos os objetos.
export function cleanOrder(value: unknown): Orders {
  const pairs = Array.isArray(value) ? value.filter((p): p is [string, unknown] => Array.isArray(p) && isText(p[0], 80)) : []
  const unique = new Map(pairs.map(([key, list]) => [key, cleanList(list)]))
  return [...unique].slice(0, MAX_LISTS)
}

export function orderOf(orders: Orders, key: string): readonly string[] {
  return orders.find(([k]) => k === key)?.[1] ?? []
}

export function withOrder(orders: Orders, key: string, keys: readonly string[]): Orders {
  const others = orders.filter(([k]) => k !== key)
  return keys.length ? [...others, [key, [...keys]]] : others
}

export function mergeOrder(here: Orders, there: Orders): Orders {
  return cleanOrder([...here, ...there.filter(([key]) => !orderOf(here, key).length)])
}

export const orderStore = storedValue('aurora.ordem', cleanOrder)

export function useOrdered<T>(key: string, items: readonly T[], keyOf: (item: T) => string): T[] {
  const orders = orderStore.use()
  return useMemo(() => ordered(items, orderOf(orders, key), keyOf), [orders, key, items, keyOf])
}

export const byText = (text: string) => text
export const byId = (item: { id: string }) => item.id
