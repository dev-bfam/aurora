import { useEffect, useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { primaryButton, secondaryButton } from '../../components/buttonStyles'
import { Field, inputClass } from '../../components/Field'
import type { Prescription } from '../../data/types'
import { sameContent } from '../../domain/contentRules'
import type { ContentCollection } from '../../domain/edits'
import { bigChanges, type Draft, type DraftErrors, draftToPrescription } from '../../domain/prescriptionDraft'
import { BodyFields, ErrorText, type FieldHelpers, invalidProps } from './BodyFields'

type Props = {
  collection: ContentCollection
  initial: Draft
  current: Prescription | null
  categories: readonly string[]
  heading: string
  model?: boolean
  note?: string
  onSave: (value: Prescription) => boolean
  onDone: (saved: Prescription | null) => void
}

export function PrescriptionForm({ collection, initial, current, categories, heading, model, note, onSave, onDone }: Props) {
  const [draft, setDraft] = useState(initial)
  const [errors, setErrors] = useState<DraftErrors>({})
  const [warnings, setWarnings] = useState<readonly string[]>([])
  const [storageFailed, setStorageFailed] = useState(false)
  const id = useId()
  const titleRef = useRef<HTMLInputElement>(null)
  const warningRef = useRef<HTMLDivElement>(null)
  const failureRef = useRef<HTMLParagraphElement>(null)
  const f: FieldHelpers = { fieldId: (path) => `${id}-${path.replaceAll('.', '-')}`, error: (path) => errors[path] }

  useEffect(() => titleRef.current?.focus(), [])

  function change(patch: Partial<Draft>) {
    setDraft((d) => ({ ...d, ...patch }))
    setWarnings([])
  }

  function save() {
    const result = draftToPrescription(draft, collection)
    if (!result.ok) {
      flushSync(() => setErrors(result.errors))
      document.getElementById(f.fieldId(Object.keys(result.errors)[0] ?? ''))?.focus()
      return
    }
    setErrors({})
    if (current && sameContent(current, result.value, collection)) return onDone(null)
    const risky = bigChanges(current, result.value)
    if (risky.length && !warnings.length) {
      flushSync(() => setWarnings(risky))
      warningRef.current?.focus()
      return
    }
    if (onSave(result.value)) return onDone(result.value)
    flushSync(() => setStorageFailed(true))
    failureRef.current?.focus()
  }

  return (
    <fieldset className="grid max-w-3xl gap-4">
      <legend className="mb-2 text-lg font-semibold">{heading}</legend>
      {note && (
        <p id={`${id}-nota`} className="font-semibold text-cuidado">
          {note}
        </p>
      )}
      <Field id={f.fieldId('title')} label={model ? 'Nome do modelo' : 'Nome'} hint={<ErrorText f={f} path="title" />}>
        <input ref={titleRef} {...invalidProps(f, 'title', note ? `${id}-nota` : undefined)} value={draft.title} onChange={(e) => change({ title: e.target.value })} className={inputClass} />
      </Field>
      {!model && (
        <div className="grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <Field id={f.fieldId('category')} label="Categoria" hint={<ErrorText f={f} path="category" />}>
            <input
              {...invalidProps(f, 'category')}
              list={`${f.fieldId('category')}-lista`}
              autoComplete="off"
              value={draft.category}
              onChange={(e) => change({ category: e.target.value })}
              className={inputClass}
            />
            <datalist id={`${f.fieldId('category')}-lista`}>
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </Field>
          <Field id={f.fieldId('cid')} label="CID (opcional)" hint={<ErrorText f={f} path="cid" />}>
            <input {...invalidProps(f, 'cid')} autoComplete="off" value={draft.cid} onChange={(e) => change({ cid: e.target.value })} className={inputClass} />
          </Field>
        </div>
      )}
      <BodyFields draft={draft} onChange={change} f={f} />
      {errors.form && (
        <p id={f.fieldId('form')} tabIndex={-1} className="text-sm text-alerta">
          {errors.form}
        </p>
      )}
      {warnings.length > 0 && (
        <div ref={warningRef} tabIndex={-1} role="alert" className="text-cuidado">
          <p className="font-semibold">Confira a dose antes de salvar:</p>
          <ul className="mt-1 list-disc pl-5">
            {warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      )}
      {storageFailed && (
        <p ref={failureRef} tabIndex={-1} role="alert" className="font-semibold text-alerta">
          Não deu para guardar neste aparelho. O que você escreveu continua aqui.
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={save} className={primaryButton}>
          {warnings.length ? 'Salvar mesmo assim' : 'Salvar'}
        </button>
        <button type="button" onClick={() => onDone(null)} className={secondaryButton}>
          Cancelar
        </button>
      </div>
    </fieldset>
  )
}
