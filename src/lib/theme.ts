import { type Reader, readItem, writeItem } from './storage'

export type Theme = 'escuro' | 'claro'

const KEY = 'aurora.tema'
const BAR_COLOR: Record<Theme, string> = { escuro: '#121417', claro: '#f7f7f5' }

export function loadTheme(storage?: Reader): Theme {
  return readItem(KEY, storage) === 'claro' ? 'claro' : 'escuro'
}

export function applyTheme(theme: Theme): void {
  if (theme === 'claro') document.documentElement.dataset.tema = 'claro'
  else delete document.documentElement.dataset.tema
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR_COLOR[theme])
}

export function saveTheme(theme: Theme): void {
  applyTheme(theme)
  writeItem(KEY, theme)
}
