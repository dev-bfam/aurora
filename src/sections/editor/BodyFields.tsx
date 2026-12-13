import { secondaryButton } from '../../components/buttonStyles'
import { Field, inputClass, textareaClass } from '../../components/Field'
import { FieldError } from '../../components/FieldError'
import type { Item } from '../../data/types'
import { UNITS, unitLabel } from '../../domain/contentRules'
import { formatDose, pediatricDose } from '../../domain/pediatricDose'
import { type Draft, type DoseDraft, EMPTY_DOSE, EMPTY_ITEM, parseAmount } from '../../domain/prescriptionDraft'
import { useListFocus } from '../../lib/useListFocus'

export type FieldHelpers = { fieldId: (path: string) => string; error: (path: string) => string | undefined }
type Props = { draft: Draft; onChange: (patch: Partial<Draft>) => void; f: FieldHelpers }

const PREVIEW_KG = 10

export function invalidProps(f: FieldHelpers, path: string, noteId?: string) {
  const invalid = Boolean(f.error(path))
  const described = [invalid ? `${f.fieldId(path)}-erro` : '', noteId ?? ''].filter(Boolean).join(' ')
  return {
    id: f.fieldId(path),
    'aria-invalid': invalid || undefined,
    'aria-describedby': described || undefined,
  }
}

export function ErrorText({ f, path }: { f: FieldHelpers; path: string }) {
  const message = f.error(path)
  return message ? <FieldError id={`${f.fieldId(path)}-erro`}>{message}</FieldError> : null
}

function GroupError({ f, path }: { f: FieldHelpers; path: string }) {
  const message = f.error(path)
  return message ? (
    <p id={f.fieldId(path)} tabIndex={-1} className="text-sm text-alerta">
      {message}
    </p>
  ) : null
}

export function BodyFields({ draft, onChange, f }: Props) {
  if (draft.kind === 'text') {
    return (
      <Field id={f.fieldId('text')} label="Texto" hint={<ErrorText f={f} path="text" />}>
        <textarea {...invalidProps(f, 'text')} rows={10} value={draft.text} onChange={(e) => onChange({ text: e.target.value })} className={textareaClass} />
      </Field>
    )
  }
  if (draft.kind === 'pediatric') return <Dose dose={draft.doses[0] ?? EMPTY_DOSE} onChange={(dose) => onChange({ doses: [dose] })} f={f} />
  return (
    <>
      <GroupError f={f} path="items" />
      <Items group="emergency" title="Pronto-socorro (IV/IM)" items={draft.emergency} onChange={(emergency) => onChange({ emergency })} f={f} />
      <Items group="home" title="Receita para casa" items={draft.home} onChange={(home) => onChange({ home })} f={f} />
    </>
  )
}

type ItemsProps = { group: 'emergency' | 'home'; title: string; items: readonly Item[]; onChange: (items: Item[]) => void; f: FieldHelpers }

function Items({ group, title, items, onChange, f }: ItemsProps) {
  const focus = useListFocus<HTMLInputElement>()
  const set = (index: number, patch: Partial<Item>) => onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)))

  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1 font-semibold">{title}</legend>
      {items.length > 0 && (
        <ul className="grid gap-3">
          {items.map((item, i) => (
            <li key={i} className="grid gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] sm:items-start">
              <div>
                <input
                  ref={focus.itemRef(i)}
                  {...invalidProps(f, `${group}.${i}.drug`)}
                  aria-label={`Remédio ${i + 1}`}
                  placeholder="Remédio (ex: Dipirona 1g)"
                  value={item.drug}
                  onChange={(e) => set(i, { drug: e.target.value })}
                  className={inputClass}
                />
                <ErrorText f={f} path={`${group}.${i}.drug`} />
              </div>
              <div>
                <input
                  {...invalidProps(f, `${group}.${i}.directions`)}
                  aria-label={`Como usar ${i + 1}`}
                  placeholder="Como usar (ex: 1 cp de 6/6h)"
                  value={item.directions}
                  onChange={(e) => set(i, { directions: e.target.value })}
                  className={inputClass}
                />
                <ErrorText f={f} path={`${group}.${i}.directions`} />
              </div>
              <button
                type="button"
                aria-label={`Remover remédio ${i + 1}`}
                onClick={() => {
                  onChange(items.filter((_, j) => j !== i))
                  focus.focusAfterRemoving(i, items.length - 1)
                }}
                className={secondaryButton}
              >
                Remover
              </button>
            </li>
          ))}
        </ul>
      )}
      <div>
        <button
          ref={focus.fallback}
          type="button"
          onClick={() => {
            onChange([...items, { ...EMPTY_ITEM }])
            focus.focusAdded(items.length + 1)
          }}
          className={secondaryButton}
        >
          + Adicionar remédio
        </button>
      </div>
    </fieldset>
  )
}

function preview(d: DoseDraft): string {
  const [mgPerKg, mgPerMl, maxMg] = [parseAmount(d.mgPerKg), parseAmount(d.mgPerMl), parseAmount(d.maxMg)]
  if (mgPerKg === null || mgPerMl === null || maxMg === null) return ''
  const result = pediatricDose({ ...d, mgPerKg, mgPerMl, maxMg }, PREVIEW_KG)
  if (result) return `Com ${PREVIEW_KG} kg: ${formatDose(result)} por dose.`
  if (!mgPerKg) return 'Sem cálculo pelo peso: falta mg/kg.'
  if (d.unit === 'ml' || d.unit === 'gt') return 'Sem cálculo pelo peso: falta a concentração.'
  return 'Sem cálculo pelo peso nesta unidade: só em ml, gotas ou mg.'
}

function Dose({ dose, onChange, f }: { dose: DoseDraft; onChange: (dose: DoseDraft) => void; f: FieldHelpers }) {
  const path = (key: keyof DoseDraft) => `doses.0.${key}`
  const text = (key: keyof DoseDraft, label: string, inputMode?: 'decimal') => (
    <Field id={f.fieldId(path(key))} label={label} hint={<ErrorText f={f} path={path(key)} />}>
      <input {...invalidProps(f, path(key))} inputMode={inputMode} value={dose[key]} onChange={(e) => onChange({ ...dose, [key]: e.target.value })} className={inputClass} />
    </Field>
  )

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <p className="text-sm text-tinta-2 sm:col-span-3">Deixe em branco o que não se aplica: sem mg/kg não há cálculo pelo peso, e sem dose máxima não há limite.</p>
      <div className="sm:col-span-3">{text('drug', 'Remédio')}</div>
      {text('mgPerKg', 'mg/kg por dose', 'decimal')}
      {text('mgPerMl', 'Concentração (mg/ml)', 'decimal')}
      <Field id={f.fieldId(path('unit'))} label="Unidade">
        <select id={f.fieldId(path('unit'))} value={dose.unit} onChange={(e) => onChange({ ...dose, unit: e.target.value })} className={inputClass}>
          {UNITS.map((u) => (
            <option key={u} value={u}>
              {unitLabel(u)}
            </option>
          ))}
        </select>
      </Field>
      {text('frequency', 'Frequência')}
      {text('maxMg', 'Dose máxima (mg)', 'decimal')}
      <div className="sm:col-span-3">
        <Field id={f.fieldId(path('notes'))} label="Observação" hint={<ErrorText f={f} path={path('notes')} />}>
          <textarea {...invalidProps(f, path('notes'))} rows={2} value={dose.notes} onChange={(e) => onChange({ ...dose, notes: e.target.value })} className={textareaClass} />
        </Field>
      </div>
      <p className="font-semibold sm:col-span-3">{preview(dose)}</p>
    </div>
  )
}
