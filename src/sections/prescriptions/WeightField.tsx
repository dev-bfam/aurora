import { useState } from 'react'
import { Field, inputClass } from '../../components/Field'
import { parseWeight } from '../../domain/pediatricDose'

export function WeightField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [checked, setChecked] = useState(false)
  const invalid = checked && value.trim() !== '' && parseWeight(value) === null

  return (
    <Field
      id="peso"
      label="Peso (kg)"
      hint={invalid && (
        <p id="peso-erro" className="mt-1 text-sm text-alerta">
          Peso inválido: use um número maior que 0 e até 200.
        </p>
      )}
    >
      <input
        id="peso"
        inputMode="decimal"
        autoComplete="off"
        value={value}
        onChange={(e) => {
          setChecked(false)
          onChange(e.target.value)
        }}
        onBlur={() => setChecked(true)}
        aria-invalid={invalid}
        aria-describedby={invalid ? 'peso-erro' : undefined}
        className={`${inputClass} max-w-[8em] tabular-nums`}
      />
    </Field>
  )
}
