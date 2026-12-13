import { type ReactNode, type Ref, useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Choices } from '../../components/Choices'
import { Field, inputClass, textareaClass } from '../../components/Field'
import {
  ADDITIVES,
  type Admission,
  admissionLines,
  ANTIBIOTICS,
  DIETS,
  drip,
  emptyAdmission,
  EXTRAS,
  FREE_DIET,
  IMAGING,
  type InsulinRow,
  LABS,
  NURSING,
  type Patient,
  type ProtocolId,
  PROTOCOLS,
  REPEATS,
  SOLUTIONS,
} from '../../domain/admission'
import { usePrint } from '../../lib/print'
import { loadProfile } from '../../lib/profile'
import { AdmissionSheet } from './AdmissionSheet'
import { MedicineSearch } from '../medicines/MedicineSearch'
import { EditableList } from './EditableList'
import { useListFocus } from './useListFocus'

type Props = { value: Admission; onChange: (value: Admission) => void }
type Patch = (patch: Partial<Admission>) => void

const button = 'min-h-11 rounded-sm border border-tinta-2 px-3 font-semibold hover:bg-filete'

function toggle(list: readonly string[], value: string): string[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value]
}

export function AdmissionForm({ value: a, onChange }: Props) {
  const print = usePrint()
  const [nothing, setNothing] = useState(false)
  const set: Patch = (patch) => {
    setNothing(false)
    onChange({ ...a, ...patch })
  }

  function submit() {
    const lines = admissionLines(a)
    if (!lines.length) return setNothing(true)
    print(<AdmissionSheet patient={a.patient} lines={lines} profile={loadProfile()} now={new Date()} />)
  }

  return (
    <div className="grid gap-8">
      <p className="text-tinta-2">Tudo editável. Edite valores antes de imprimir.</p>
      <PatientFields patient={a.patient} onChange={(patient) => set({ patient })} />
      <Section title="1 — Dieta">
        <DietFields a={a} set={set} />
      </Section>
      <Section title="2 — Hidratação EV">
        <HydrationFields a={a} set={set} />
      </Section>
      <Section title="3 — Medicações principais">
        <MainMeds a={a} set={set} />
      </Section>
      <Section title="4 — Antibióticos">
        <EditableList
          itemLabel="Antibiótico"
          items={a.antibiotics}
          onChange={(antibiotics) => set({ antibiotics })}
          quick={ANTIBIOTICS}
          freeLabel="ATB livre"
          placeholder="Ex: Ceftriaxona 2g + SF 250ml EV 1x/dia"
          action={<MedicineSearch onInsert={(text) => set({ antibiotics: [...a.antibiotics, text] })} />}
        />
      </Section>
      <GlucoseFields a={a} set={set} />
      <Section title="6 — Cuidados de Enfermagem">
        <Picks label="Cuidados de enfermagem" options={NURSING} chosen={a.nursing} onChange={(nursing) => set({ nursing })} />
      </Section>
      <Section title="7 — Exames Laboratoriais">
        <Picks label="Exames laboratoriais" options={LABS} chosen={a.labs} onChange={(labs) => set({ labs })} />
        <EditableList
          itemLabel="Exame laboratorial"
          items={a.labExtras}
          onChange={(labExtras) => set({ labExtras })}
          quick={[]}
          freeLabel="Exame livre"
          placeholder="Ex: Procalcitonina"
        />
      </Section>
      <Section title="8 — Exames de Imagem">
        <Picks label="Exames de imagem" options={IMAGING} chosen={a.imaging} onChange={(imaging) => set({ imaging })} />
        <EditableList
          itemLabel="Exame de imagem"
          items={a.imagingExtras}
          onChange={(imagingExtras) => set({ imagingExtras })}
          quick={[]}
          freeLabel="Exame livre"
          placeholder="Ex: TC de pelve com contraste"
        />
      </Section>
      <Section title="9 — Itens adicionais">
        <EditableList
          itemLabel="Item adicional"
          items={a.extras}
          onChange={(extras) => set({ extras })}
          quick={EXTRAS}
          freeLabel="Item livre"
          placeholder="Descreva o item..."
          action={<MedicineSearch onInsert={(text) => set({ extras: [...a.extras, text] })} />}
        />
      </Section>
      {nothing && (
        <p role="alert" className="text-alerta">
          Nenhuma prescrição preenchida.
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={submit} className="min-h-11 rounded-sm bg-acento px-4 font-semibold text-sobre-acento hover:brightness-110">
          Imprimir prescrição
        </button>
        <button
          type="button"
          onClick={() => {
            setNothing(false)
            onChange(emptyAdmission())
          }}
          className={button}
        >
          Limpar
        </button>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <fieldset className="grid gap-3">
      <legend className="mb-3 text-lg font-semibold">{title}</legend>
      {children}
    </fieldset>
  )
}

type TextInputProps = {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  decimal?: boolean
  placeholder?: string
  inputRef?: Ref<HTMLInputElement>
}

function TextInput({ id, label, value, onChange, decimal, placeholder, inputRef }: TextInputProps) {
  return (
    <Field id={id} label={label}>
      <input
        ref={inputRef}
        id={id}
        type="text"
        autoComplete="off"
        inputMode={decimal ? 'decimal' : undefined}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={inputClass}
      />
    </Field>
  )
}

const PATIENT_FIELDS: readonly { key: keyof Patient; label: string; placeholder?: string; decimal?: boolean; wide?: boolean }[] = [
  { key: 'name', label: 'Nome do Paciente', placeholder: 'Nome completo', wide: true },
  { key: 'birth', label: 'DN / Idade', placeholder: 'DD/MM/AAAA — XX anos' },
  { key: 'weight', label: 'Peso (kg)', decimal: true },
  { key: 'diagnosis', label: 'Diagnóstico / CID', placeholder: 'Ex: Apendicite — K35', wide: true },
  { key: 'allergies', label: 'Alergias / Comorbidades', placeholder: 'Sem alergias / HAS, DM...', wide: true },
]

function PatientFields({ patient, onChange }: { patient: Patient; onChange: (p: Patient) => void }) {
  const id = useId()
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {PATIENT_FIELDS.map((f) => (
        <div key={f.key} className={f.wide ? 'sm:col-span-2' : undefined}>
          <TextInput
            id={`${id}-${f.key}`}
            label={f.label}
            decimal={f.decimal}
            placeholder={f.placeholder}
            value={patient[f.key]}
            onChange={(v) => onChange({ ...patient, [f.key]: v })}
          />
        </div>
      ))}
    </div>
  )
}

function Select({ id, label, value, options, onChange }: { id: string; label: string; value: string; options: readonly { value: string; label: string }[]; onChange: (v: string) => void }) {
  return (
    <Field id={id} label={label}>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={inputClass}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  )
}

function DietFields({ a, set }: { a: Admission; set: Patch }) {
  const id = useId()
  const freeRef = useRef<HTMLInputElement>(null)
  const options = [...DIETS.map((d) => ({ value: d, label: d })), { value: FREE_DIET, label: 'Outra (escrever livremente)' }]
  function choose(diet: string) {
    flushSync(() => set({ diet }))
    if (diet === FREE_DIET) freeRef.current?.focus()
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Select id={`${id}-dieta`} label="Dieta" value={a.diet} options={options} onChange={choose} />
      {a.diet === FREE_DIET && (
        <TextInput
          id={`${id}-livre`}
          inputRef={freeRef}
          label="Dieta, escrita livremente"
          placeholder="Digite a dieta..."
          value={a.freeDiet}
          onChange={(freeDiet) => set({ freeDiet })}
        />
      )}
    </div>
  )
}

function HydrationFields({ a, set }: { a: Admission; set: Patch }) {
  const id = useId()
  const rate = drip(a.volume, a.hours)
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Select id={`${id}-sol`} label="Solução" value={a.solution} options={SOLUTIONS.map((s) => ({ value: s, label: s }))} onChange={(solution) => set({ solution })} />
        <Select id={`${id}-rep`} label="Repetir" value={a.repeat} options={REPEATS} onChange={(repeat) => set({ repeat })} />
        <TextInput id={`${id}-vol`} label="Volume (ml)" decimal value={a.volume} onChange={(volume) => set({ volume })} />
        <TextInput id={`${id}-h`} label="Correr em (h)" decimal value={a.hours} onChange={(hours) => set({ hours })} />
      </div>
      <p aria-live="polite" className="font-semibold">
        {rate ? `${rate.dropsPerMin} gts/min | ${rate.mlPerHour} ml/h` : '— preencha volume e tempo'}
      </p>
      <Picks label="Aditivos" showLabel options={ADDITIVES.map((x) => ({ value: x, label: x }))} chosen={a.additives} onChange={(additives) => set({ additives })} />
    </>
  )
}

function MainMeds({ a, set }: { a: Admission; set: Patch }) {
  const id = useId()
  const update = (i: number, patch: Partial<{ text: string; on: boolean }>) =>
    set({ mainMeds: a.mainMeds.map((m, j) => (j === i ? { ...m, ...patch } : m)) })
  return (
    <ul className="grid gap-2">
      {a.mainMeds.map((m, i) => (
        <li key={i} className="flex items-start gap-3">
          <label className="flex min-h-11 min-w-11 flex-none cursor-pointer items-center justify-center">
            <input
              type="checkbox"
              aria-label={`Incluir remédio ${i + 1}`}
              aria-describedby={`${id}-${i}`}
              checked={m.on}
              onChange={(e) => update(i, { on: e.target.checked })}
              className="size-6 accent-[var(--acento)]"
            />
          </label>
          <textarea
            id={`${id}-${i}`}
            rows={2}
            aria-label={`Texto do remédio ${i + 1}`}
            value={m.text}
            onChange={(e) => update(i, { text: e.target.value })}
            className={textareaClass}
          />
        </li>
      ))}
    </ul>
  )
}

function GlucoseFields({ a, set }: { a: Admission; set: Patch }) {
  const id = useId()
  return (
    <Section
      title={
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <input type="checkbox" checked={a.glucose} onChange={(e) => set({ glucose: e.target.checked })} className="size-6 flex-none accent-[var(--acento)]" />
          5 — Dextro 4/4h + Insulina Regular SC — esquema
        </label>
      }
    >
      {a.glucose && (
        <>
          <div className="sm:max-w-xs">
            <Select
              id={`${id}-proto`}
              label="Protocolo"
              value={a.protocol}
              options={Object.entries(PROTOCOLS).map(([value, p]) => ({ value, label: p.label }))}
              onChange={(v) => set({ protocol: v as ProtocolId, insulin: PROTOCOLS[v as ProtocolId].rows })}
            />
          </div>
          <InsulinRows a={a} set={set} />
        </>
      )}
    </Section>
  )
}

function InsulinRows({ a, set }: { a: Admission; set: Patch }) {
  const focus = useListFocus<HTMLInputElement>()
  const setRows = (insulin: InsulinRow[]) => set({ insulin })
  const edit = (i: number, patch: Partial<InsulinRow>) => setRows(a.insulin.map((x, j) => (j === i ? { ...x, ...patch } : x)))

  return (
    <>
      <p className="text-sm font-semibold">ESQUEMA INSULINA REGULAR — EDITÁVEL</p>
      <ul className="grid gap-4 sm:gap-2">
        {a.insulin.map((r, i) => (
          <li key={i} className="grid items-start gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto]">
            <input
              ref={focus.itemRef(i)}
              type="text"
              aria-label={`Faixa ${i + 1}`}
              placeholder="Faixa (ex: 141-180)"
              value={r.range}
              onChange={(e) => edit(i, { range: e.target.value })}
              className={inputClass}
            />
            <textarea
              rows={2}
              aria-label={`Conduta da faixa ${i + 1}`}
              placeholder="Conduta (ex: 4 UI SC)"
              value={r.dose}
              onChange={(e) => edit(i, { dose: e.target.value })}
              className={textareaClass}
            />
            <button
              type="button"
              aria-label={`Remover faixa ${i + 1}`}
              onClick={() => {
                setRows(a.insulin.filter((_, j) => j !== i))
                focus.focusAfterRemoving(i, a.insulin.length - 1)
              }}
              className={`${button} justify-self-start`}
            >
              Remover
            </button>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <button
          ref={focus.fallback}
          type="button"
          onClick={() => {
            setRows([...a.insulin, { range: '', dose: '' }])
            focus.focusAdded(a.insulin.length + 1)
          }}
          className={button}
        >
          + Adicionar faixa
        </button>
        <button type="button" onClick={() => setRows([...PROTOCOLS[a.protocol].rows])} className={button}>
          Restaurar protocolo
        </button>
      </div>
    </>
  )
}

function Picks({ label, options, chosen, onChange, showLabel }: { label: string; showLabel?: boolean; options: readonly { value: string; label: string }[]; chosen: readonly string[]; onChange: (v: string[]) => void }) {
  return (
    <Choices
      label={label}
      hideLabel={!showLabel}
      options={options.map((o) => ({ id: o.value, label: o.label }))}
      isPressed={(v) => chosen.includes(v)}
      onPress={(v) => onChange(toggle(chosen, v))}
    />
  )
}
