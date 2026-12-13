export function parsePositive(input: string): number | null {
  const text = input.trim()
  if (!/^\d+([.,]\d+)?$/.test(text)) return null
  const value = Number(text.replace(',', '.'))
  return value > 0 ? value : null
}

export function fixed(value: number, digits: number): string {
  return value.toFixed(digits).replace('.', ',')
}

export function plain(value: number): string {
  return String(value).replace('.', ',')
}

export function twoDigits(value: number): string {
  return String(value).padStart(2, '0')
}
