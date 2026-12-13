import { useEffect, useRef, useState } from 'react'
import { Field, inputClass } from '../../components/Field'
import { certificateText, CIDS, dateInputValue, MIN_YEAR, parseDateInput, parseDays } from '../../domain/certificate'
import { usePrint } from '../../lib/print'
import { loadProfile } from '../../lib/profile'
import { CertificateSheet } from './CertificateSheet'

export type CertificateDraft = {
  name: string
  cpf: string
  days: string
  cid: string
  note: string
  start: string
  defaultStart: string
}

export function emptyCertificate(today = dateInputValue(new Date())): CertificateDraft {
  return { name: '', cpf: '', days: '', cid: '', note: '', start: today, defaultStart: today }
}

export function refreshStart(draft: CertificateDraft, today: string): CertificateDraft | null {
  const untouched = !draft.name && !draft.cpf && !draft.days && !draft.cid && !draft.note && draft.start === draft.defaultStart
  return untouched && draft.start !== today ? { ...draft, start: today, defaultStart: today } : null
}

type Props = { draft: CertificateDraft; onChange: (draft: CertificateDraft) => void }

export function CertificateForm({ draft, onChange }: Props) {
  const print = usePrint()
  const [profile] = useState(loadProfile)
  const [errors, setErrors] = useState<{ days?: boolean; start?: boolean }>({})
  const daysRef = useRef<HTMLInputElement>(null)
  const startRef = useRef<HTMLInputElement>(null)
  const set = (patch: Partial<CertificateDraft>) => onChange({ ...draft, ...patch })
  const [onOpen] = useState(() => ({ refreshed: refreshStart(draft, dateInputValue(new Date())), onChange }))

  useEffect(() => {
    if (onOpen.refreshed) onOpen.onChange(onOpen.refreshed)
  }, [onOpen])

  function submit() {
    const days = parseDays(draft.days)
    const start = parseDateInput(draft.start)
    setErrors({ days: days === null, start: start === null })
    if (days === null) return daysRef.current?.focus()
    if (start === null) return startRef.current?.focus()
    print(<CertificateSheet text={certificateText({ ...draft, days, start })} profile={profile} />)
  }

  const text = (key: 'name' | 'cpf' | 'note', label: string, extra?: { inputMode?: 'numeric' }) => (
    <Field id={`atestado-${key}`} label={label}>
      <input
        id={`atestado-${key}`}
        type="text"
        autoComplete="off"
        value={draft[key]}
        onChange={(e) => set({ [key]: e.target.value })}
        className={inputClass}
        {...extra}
      />
    </Field>
  )

  return (
    <div
      className="grid gap-4 sm:grid-cols-2"
    >
      {text('name', 'Nome do paciente')}
      {text('cpf', 'CPF (opcional)', { inputMode: 'numeric' })}
      <Field
        id="atestado-dias"
        label="Dias de afastamento"
        hint={errors.days && <FieldError id="atestado-dias-erro">Informe os dias: um número inteiro de 1 a 365.</FieldError>}
      >
        <input
          ref={daysRef}
          id="atestado-dias"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={draft.days}
          onChange={(e) => {
            set({ days: e.target.value })
            setErrors((current) => ({ ...current, days: false }))
          }}
          aria-invalid={errors.days || undefined}
          aria-describedby={errors.days ? 'atestado-dias-erro' : undefined}
          className={inputClass}
        />
      </Field>
      <Field
        id="atestado-inicio"
        label="Data de início do afastamento"
        hint={errors.start && <FieldError id="atestado-inicio-erro">Informe uma data de início válida.</FieldError>}
      >
        <input
          ref={startRef}
          id="atestado-inicio"
          type="date"
          value={draft.start}
          onChange={(e) => {
            set({ start: e.target.value })
            setErrors((current) => ({ ...current, start: false }))
          }}
          min={`${MIN_YEAR}-01-01`}
          max={`${new Date().getFullYear() + 1}-12-31`}
          aria-invalid={errors.start || undefined}
          aria-describedby={errors.start ? 'atestado-inicio-erro' : undefined}
          className={inputClass}
        />
      </Field>
      <Field
        id="atestado-cid"
        label="CID-10 (digite código ou nome)"
        hint={
          <p id="atestado-cid-dica" className="mt-1 text-sm text-tinta-2">
            Escolhendo da lista, na folha sai só o código.
          </p>
        }
      >
        <input
          id="atestado-cid"
          type="text"
          list="lista-cid"
          aria-describedby="atestado-cid-dica"
          autoComplete="off"
          value={draft.cid}
          onChange={(e) => set({ cid: e.target.value })}
          className={inputClass}
        />
        <datalist id="lista-cid">
          {CIDS.map((c) => (
            <option key={c.code} value={`${c.code} — ${c.name}`} />
          ))}
        </datalist>
      </Field>
      {text('note', 'Observação (opcional)')}
      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <button type="button" onClick={submit} className="min-h-11 rounded-sm bg-acento px-4 font-semibold text-sobre-acento hover:brightness-110">
          Imprimir atestado
        </button>
        <button
          type="button"
          onClick={() => {
            onChange(emptyCertificate())
            setErrors({})
          }}
          className="min-h-11 rounded-sm border border-tinta-2 px-4 font-semibold hover:bg-filete"
        >
          Limpar
        </button>
      </div>
      {!profile.name && (
        <p className="text-sm text-tinta-2 sm:col-span-2">
          A assinatura e o cabeçalho vêm do perfil do médico, ainda vazio.{' '}
          <a href="#/mais" className="inline-flex min-h-11 items-center font-semibold text-acento underline underline-offset-2">
            Preencher em Mais
          </a>
        </p>
      )}
    </div>
  )
}

function FieldError({ id, children }: { id: string; children: string }) {
  return (
    <p id={id} className="mt-1 text-sm text-alerta">
      {children}
    </p>
  )
}
