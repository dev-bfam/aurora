import { useMemo } from 'react'
import { secondaryButton } from '../../components/buttonStyles'
import { BackLink } from '../../components/BackLink'
import { Field, inputClass } from '../../components/Field'
import { NumberField } from '../../components/NumberField'
import { plain } from '../../domain/numbers'
import { type CalculatorDef, computeResult, type FieldDef, initialValues, readNumber, type Values } from './catalog'
import { ResultView } from './ResultView'

type Props = { calculator: CalculatorDef; values: Values; onChange: (values: Values) => void }

export function CalculatorView({ calculator, values, onChange }: Props) {
  const result = useMemo(() => computeResult(calculator, values), [calculator, values])
  const set = (key: string, value: string) => onChange({ ...values, [key]: value })

  return (
    <article>
      <BackLink href="#/calculos" label="Cálculos" />
      <h1 className="mt-2 text-2xl leading-tight font-semibold">{calculator.title}</h1>
      <p className="mt-1 text-tinta-2">{calculator.description}</p>
      <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
        {calculator.fields.map((field) => (
          <div key={field.key} className={field.kind === 'select' && field.wide ? 'sm:col-span-2' : undefined}>
            <Input field={field} id={`${calculator.id}-${field.key}`} value={values[field.key] ?? ''} onChange={(v) => set(field.key, v)} />
          </div>
        ))}
        <div className="sm:col-span-2">
          <button
            type="button"
            onClick={() => onChange(initialValues(calculator))}
            className={secondaryButton}
          >
            Limpar
          </button>
        </div>
      </form>
      <section aria-labelledby="resultado" className="mt-6 border-t border-filete pt-4">
        <h2 id="resultado" className="text-sm font-semibold text-tinta-2">
          Resultado
        </h2>
        <div aria-live="polite" className="mt-2">
          <ResultView result={result} />
        </div>
      </section>
    </article>
  )
}

function Input({ field, id, value, onChange }: { field: FieldDef; id: string; value: string; onChange: (value: string) => void }) {
  if (field.kind === 'number') {
    return (
      <NumberField
        id={id}
        label={field.label}
        value={value}
        onChange={onChange}
        isValid={(text) => readNumber(field, text) !== null}
        error={
          field.range
            ? `Valor inválido: use um número de ${plain(field.range[0])} a ${plain(field.range[1])}.`
            : 'Valor inválido: use um número maior que zero.'
        }
        hint={field.hint}
      />
    )
  }
  return (
    <Field id={id} label={field.label}>
      {field.kind === 'select' ? (
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={inputClass}>
          {field.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          type={field.kind}
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={inputClass}
        />
      )}
    </Field>
  )
}
