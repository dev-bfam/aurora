import { NumberField } from '../../components/NumberField'
import { parseWeight } from '../../domain/pediatricDose'

export function WeightField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <NumberField
      id="peso"
      label="Peso (kg)"
      value={value}
      onChange={onChange}
      isValid={(text) => parseWeight(text) !== null}
      error="Peso inválido: use um número maior que 0 e até 200."
      className="max-w-[8em]"
    />
  )
}
