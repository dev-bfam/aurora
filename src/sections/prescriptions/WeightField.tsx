import { NumberField } from '../../components/NumberField'
import { parseWeight } from '../../domain/pediatricDose'

type Props = { id?: string; value: string; onChange: (value: string) => void; minKg?: number }

export function WeightField({ id = 'peso', value, onChange, minKg }: Props) {
  return (
    <NumberField
      id={id}
      label="Peso (kg)"
      value={value}
      onChange={onChange}
      isValid={(text) => (parseWeight(text) ?? 0) >= (minKg ?? Number.MIN_VALUE)}
      error={minKg ? `Peso inválido: use um número de ${minKg} a 200.` : 'Peso inválido: use um número maior que 0 e até 200.'}
      className="max-w-[8em]"
    />
  )
}
