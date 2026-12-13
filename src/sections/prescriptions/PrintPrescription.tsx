import { type ReactNode, useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Field, inputClass } from '../../components/Field'
import { Icon } from '../../components/Icon'
import { Modal } from '../../components/Modal'
import { certificateText, CIDS, parseDays, suggestedCid } from '../../domain/certificate'
import { usePrint } from '../../lib/print'
import { loadProfile } from '../../lib/profile'
import { CertificateSheet } from '../documents/CertificateSheet'
import { PrescriptionSheet } from '../documents/PrescriptionSheet'

type Source = { title: string; text: string; category: string; cid?: string }

export function PrintPrescription(source: Source) {
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  function close() {
    flushSync(() => setOpen(false))
    buttonRef.current?.focus()
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-tinta-2 px-4 font-semibold hover:bg-filete"
      >
        <Icon name="imprimir" />
        Imprimir
      </button>
      {open && <PrintDialog source={source} onClose={close} />}
    </>
  )
}

function PrintDialog({ source, onClose }: { source: Source; onClose: () => void }) {
  const daysRef = useRef<HTMLInputElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const id = useId()
  const print = usePrint()
  const [patient, setPatient] = useState('')
  const [text, setText] = useState(source.text)
  const [withCertificate, setWithCertificate] = useState(false)
  const [days, setDays] = useState('1')
  const [cid, setCid] = useState(() => suggestedCid(source.category, source.cid))
  const [daysError, setDaysError] = useState(false)

  function submit() {
    const dayCount = parseDays(days)
    if (withCertificate && dayCount === null) {
      setDaysError(true)
      daysRef.current?.focus()
      return
    }
    const profile = loadProfile()
    let certificate: ReactNode = null
    if (withCertificate && dayCount !== null) {
      const certText = certificateText({ name: patient, cpf: '', days: dayCount, cid, note: '', start: new Date() })
      certificate = (
        <div className="break-before-page">
          <CertificateSheet text={certText} profile={profile} />
        </div>
      )
    }
    print(
      <>
        <PrescriptionSheet patient={patient} text={text} profile={profile} />
        {certificate}
      </>,
    )
    onClose()
  }

  return (
    <Modal title="Imprimir receita" subtitle={source.title} initialFocus={nameRef} onClose={onClose}>
      <div className="grid gap-4">
        <Field id={`${id}-paciente`} label="Nome do paciente">
          <input
            ref={nameRef}
            id={`${id}-paciente`}
            type="text"
            autoComplete="off"
            value={patient}
            onChange={(e) => setPatient(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field id={`${id}-texto`} label="Prescrição — edite se precisar">
          <textarea
            id={`${id}-texto`}
            rows={10}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className={`${inputClass} py-2 leading-relaxed`}
          />
        </Field>
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={withCertificate}
            onChange={(e) => {
              setWithCertificate(e.target.checked)
              setDaysError(false)
            }}
            className="size-6 flex-none accent-[var(--acento)]"
          />
          <span className="font-semibold">Gerar atestado médico junto</span>
        </label>
        {withCertificate && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              id={`${id}-dias`}
              label="Dias de afastamento"
              hint={
                daysError && (
                  <p id={`${id}-dias-erro`} className="mt-1 text-sm text-alerta">
                    Informe os dias: um número inteiro de 1 a 365.
                  </p>
                )
              }
            >
              <input
                ref={daysRef}
                id={`${id}-dias`}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={days}
                onChange={(e) => {
                  setDays(e.target.value)
                  setDaysError(false)
                }}
                aria-invalid={daysError || undefined}
                aria-describedby={daysError ? `${id}-dias-erro` : undefined}
                className={inputClass}
              />
            </Field>
            <Field id={`${id}-cid`} label="CID-10 (opcional)">
              <input
                id={`${id}-cid`}
                type="text"
                list={`${id}-lista-cid`}
                autoComplete="off"
                value={cid}
                onChange={(e) => setCid(e.target.value)}
                className={inputClass}
              />
              <datalist id={`${id}-lista-cid`}>
                {CIDS.map((c) => (
                  <option key={c.code} value={`${c.code} — ${c.name}`} />
                ))}
              </datalist>
            </Field>
          </div>
        )}
        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-sm border border-tinta-2 px-4 font-semibold hover:bg-filete"
          >
            Cancelar
          </button>
          <button type="button" onClick={submit} className="min-h-11 rounded-sm bg-acento px-4 font-semibold text-sobre-acento hover:brightness-110">
            Imprimir
          </button>
        </div>
      </div>
    </Modal>
  )
}
