export type Item = { drug: string; directions: string }

export type PediatricDose = {
  drug: string
  mgPerKg: number
  mgPerMl: number
  unit: string
  frequency: string
  maxMg: number
  notes: string
}

type Base = { id: string; category: string; title: string; cid?: string; tag?: string; route?: string }

export type Prescription =
  | (Base & { kind: 'structured'; emergency: Item[]; home: Item[] })
  | (Base & { kind: 'text'; text: string })
  | (Base & { kind: 'pediatric'; doses: PediatricDose[] })
