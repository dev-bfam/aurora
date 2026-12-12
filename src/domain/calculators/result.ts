export type Tone = 'cuidado' | 'alerta'
export type Line = { text: string; tone?: Tone }
export type Figure = { value: string; label?: string }
export type Dose = { name: string; amount: string; detail: string; caution?: string }
export type Block = { title: string; doses: Dose[]; lines?: Line[] }

export type Result =
  | { kind: 'message'; text: string }
  | { kind: 'done'; figures?: Figure[]; verdict?: Line; lines?: Line[]; blocks?: Block[]; note?: string }

export function message(text = 'Preencha os campos'): Result {
  return { kind: 'message', text }
}

export type Input = number | null
