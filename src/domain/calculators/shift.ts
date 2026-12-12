import { message, type Result } from './result'

const DAY = 24 * 60

export type ShiftInput = { start: string; end: string; first: string; second: string }

export function splitShift({ start, end, first, second }: ShiftInput): Result {
  const startMin = toMinutes(start)
  const endMin = toMinutes(end)
  if (startMin === null || endMin === null) return message('Preencha os horários')
  const total = endMin > startMin ? endMin - startMin : DAY - startMin + endMin
  const half = Math.floor(total / 2)
  const middle = toClock(startMin + half)
  return {
    kind: 'done',
    lines: [
      { text: `${first.trim() || 'Pessoa 1'}: ${start} → ${middle}` },
      { text: `${second.trim() || 'Pessoa 2'}: ${middle} → ${end}` },
    ],
    note: `Duração total: ${duration(total)} | Cada um: ${duration(half)}`,
  }
}

function toMinutes(clock: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(clock)
  return match ? Number(match[1]) * 60 + Number(match[2]) : null
}

function toClock(minutes: number): string {
  const m = minutes % DAY
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

function duration(minutes: number): string {
  return `${Math.floor(minutes / 60)}h${minutes % 60 ? `${minutes % 60}min` : ''}`
}
