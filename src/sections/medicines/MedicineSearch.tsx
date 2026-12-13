import { type MouseEvent, useId, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { CopyButton } from '../../components/CopyButton'
import { Field, inputClass } from '../../components/Field'
import { Icon } from '../../components/Icon'
import { Modal } from '../../components/Modal'
import { hitText, type MedicineHit, medicineIndex, MIN_QUERY, searchMedicines, WEB_SOURCES } from '../../domain/medicineSearch'
import { useContent } from '../../lib/editsStore'

const PREVIEW_LENGTH = 240
const button = 'inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-sm border border-tinta-2 px-3 font-semibold hover:bg-filete'

type Props = { onInsert?: (text: string) => void; iconOnly?: boolean }

export function MedicineSearch({ onInsert, iconOnly }: Props) {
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
        aria-label={iconOnly ? 'Buscar medicação / posologia' : undefined}
        className={iconOnly ? 'inline-flex size-11 items-center justify-center rounded-sm hover:bg-filete' : button}
      >
        <Icon name="buscar" />
        {!iconOnly && 'Buscar med'}
      </button>
      {open && <SearchDialog onInsert={onInsert} onClose={close} />}
    </>
  )
}

function SearchDialog({ onInsert, onClose }: { onInsert?: (text: string) => void; onClose: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const id = useId()
  const [query, setQuery] = useState('')
  const [missingQuery, setMissingQuery] = useState(false)
  const content = useContent()
  const index = useMemo(() => medicineIndex(content), [content])
  const hits = useMemo(() => searchMedicines(query, index), [query, index])
  const term = query.trim()

  function requireTerm(event?: MouseEvent) {
    if (term) return true
    event?.preventDefault()
    setMissingQuery(true)
    inputRef.current?.focus()
    return false
  }

  function insert(hit: MedicineHit) {
    onInsert?.(hitText(hit))
    onClose()
  }

  return (
    <Modal title="Buscar medicação / posologia" initialFocus={inputRef} onClose={onClose}>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          const first = WEB_SOURCES[0]
          if (first && requireTerm()) window.open(first.url(term), '_blank', 'noopener,noreferrer')
        }}
      >
        <Field
          id={`${id}-busca`}
          label="Medicação"
          hint={
            missingQuery ? (
              <p key="erro" id={`${id}-dica`} role="alert" className="mt-1 text-sm text-alerta">
                Digite o nome da medicação primeiro.
              </p>
            ) : (
              <p key="dica" id={`${id}-dica`} className="mt-1 text-sm text-tinta-2">
                Busca no banco do app (offline) — prescrições, pediatria e suas condutas.
              </p>
            )
          }
        >
          <input
            ref={inputRef}
            id={`${id}-busca`}
            type="search"
            autoComplete="off"
            enterKeyHint="search"
            placeholder="Ex: ceftriaxona, dipirona, omeprazol..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setMissingQuery(false)
            }}
            aria-describedby={`${id}-dica`}
            aria-invalid={missingQuery || undefined}
            className={inputClass}
          />
        </Field>
      </form>

      <p aria-live="polite" className="mt-4 text-sm text-tinta-2">
        {term.length < MIN_QUERY
          ? 'Digite ao menos 2 letras...'
          : hits.length === 0
            ? 'Nada encontrado no banco local. Use os botões da web abaixo.'
            : `${hits.length} ${hits.length === 1 ? 'resultado' : 'resultados'}`}
      </p>
      {hits.length > 0 && (
        <ul className="mt-2 max-h-[40dvh] overflow-y-auto border-b border-filete">
          {hits.map((hit, i) => (
            <Hit key={`${i}-${hit.name}`} hit={hit} onInsert={onInsert && (() => insert(hit))} />
          ))}
        </ul>
      )}

      <h3 className="mt-6 text-sm font-semibold">Posologia — abrir em nova aba</h3>
      <div className="mt-2 flex flex-wrap gap-2">
        {WEB_SOURCES.map((source) => (
          <a
            key={source.label}
            href={source.url(term)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => requireTerm(e)}
            className={button}
          >
            {source.label}
          </a>
        ))}
      </div>
      <p className="mt-2 text-sm text-tinta-2">Enter abre direto no Whitebook. Login do app é exigido pelo site.</p>

      <div className="mt-6 flex justify-end">
        <button type="button" onClick={onClose} className={button}>
          Fechar
        </button>
      </div>
    </Modal>
  )
}

function Hit({ hit, onInsert }: { hit: MedicineHit; onInsert?: () => void }) {
  const nameId = useId()
  const preview = hit.directions.length > PREVIEW_LENGTH ? `${hit.directions.slice(0, PREVIEW_LENGTH)}…` : hit.directions
  return (
    <li className="border-t border-filete py-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p id={nameId} className="min-w-0 flex-1 font-semibold">
          {hit.name}
        </p>
        <div className="flex flex-wrap gap-2">
          {onInsert && (
            <button type="button" onClick={onInsert} aria-describedby={nameId} className={button}>
              Inserir
            </button>
          )}
          <CopyButton text={hitText(hit)} label="Copiar" variant="secondary" describedBy={nameId} />
        </div>
      </div>
      {preview && <p className="mt-1 text-sm whitespace-pre-line">{preview}</p>}
      <p className="mt-1 text-sm text-tinta-2">
        {hit.source} · {hit.context}
      </p>
    </li>
  )
}
