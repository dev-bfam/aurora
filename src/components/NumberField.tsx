import { useState } from 'react'
import { Field, inputClass } from './Field'

type Props = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  isValid: (value: string) => boolean
  error: string
  hint?: string
  className?: string
}

export function NumberField({ id, label, value, onChange, isValid, error, hint, className = '' }: Props) {
  const [checked, setChecked] = useState(false)
  const invalid = checked && value.trim() !== '' && !isValid(value)
  const describedBy = [invalid && `${id}-erro`, hint && `${id}-dica`].filter(Boolean).join(' ') || undefined

  return (
    <Field
      id={id}
      label={label}
      hint={
        <>
          {hint && (
            <p id={`${id}-dica`} className="mt-1 text-sm text-tinta-2">
              {hint}
            </p>
          )}
          {invalid && (
            <p id={`${id}-erro`} className="mt-1 text-sm text-alerta">
              {error}
            </p>
          )}
        </>
      }
    >
      <input
        id={id}
        inputMode="decimal"
        autoComplete="off"
        value={value}
        onChange={(e) => {
          setChecked(false)
          onChange(e.target.value)
        }}
        onBlur={() => setChecked(true)}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        className={`${inputClass} tabular-nums ${className}`}
      />
    </Field>
  )
}
