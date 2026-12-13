import { useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { secondaryButton } from '../../components/buttonStyles'
import { Choices } from '../../components/Choices'
import { CopyButton } from '../../components/CopyButton'
import { Field, inputClass } from '../../components/Field'
import type { Item, PediatricDose, Prescription } from '../../data/types'
import { emergencyText, homeText, pediatricText } from '../../domain/copyText'
import { applySwap, MIN_WEIGHT_KG, needsWeight, swapFor, weighText } from '../../domain/mineDose'
import { formatDose, parseWeight, pediatricDose } from '../../domain/pediatricDose'
import { SaveAsNew } from '../editor/SaveAsNew'
import { PrintPrescription } from './PrintPrescription'
import { WeightField } from './WeightField'

type HeadingLevel = 3 | 4

type Props = { prescription: Prescription; weightKg: number | null; level: HeadingLevel }

export function PrescriptionBody({ prescription: p, weightKg, level }: Props) {
  if (p.kind === 'text') return <TextBody prescription={p} />
  if (p.kind === 'pediatric') return <PediatricBody title={p.title} doses={p.doses} weightKg={weightKg} />
  return (
    <>
      {p.emergency.length > 0 && (
        <ItemGroup title="Pronto-socorro (IV/IM)" items={p.emergency} format={emergencyText} variant="secondary" level={level} />
      )}
      {p.home.length > 0 && (
        <ItemGroup title="Receita para casa" items={p.home} format={homeText} variant="primary" level={level} printable={{ title: p.title, category: p.category, cid: p.cid }} />
      )}
    </>
  )
}

function TextBody({ prescription: p }: { prescription: Extract<Prescription, { kind: 'text' }> }) {
  const swap = swapFor(p.id)
  const [swapped, setSwapped] = useState(false)
  const [weight, setWeight] = useState('')
  const weightId = useId()
  const kg = parseWeight(weight)
  const base = swap && swapped ? applySwap(swap, p.text) : p.text
  const result = kg !== null && kg >= MIN_WEIGHT_KG ? weighText(base, kg) : null
  const text = result ? result.text : base
  const [edited, setEdited] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [savedAs, setSavedAs] = useState<string | null>(null)
  const saveRef = useRef<HTMLButtonElement>(null)
  const savedRef = useRef<HTMLParagraphElement>(null)
  const editId = useId()

  function doneSaving(item: Prescription | null) {
    flushSync(() => {
      setSaving(false)
      if (!item) return
      setEdited(null)
      setSavedAs(item.title)
    })
    if (item) savedRef.current?.focus()
    else saveRef.current?.focus()
  }

  if (saving && edited !== null) return <SaveAsNew title={p.title} category={p.category} cid={p.cid} text={edited} onDone={doneSaving} />

  return (
    <div className="grid gap-4">
      {edited === null && swap && (
        <Choices
          label="Troca de remédio"
          hideLabel
          options={[{ id: swap.id, label: swap.label, tone: swapped ? 'verde' : 'ambar', lit: true }]}
          isPressed={() => swapped}
          onPress={() => setSwapped(!swapped)}
        />
      )}
      {edited === null && needsWeight(p.title, p.category, p.text) && (
        <div>
          <WeightField id={weightId} value={weight} onChange={setWeight} minKg={MIN_WEIGHT_KG} />
          {result && !result.calculated && (
            <p className="mt-2 text-sm text-tinta-2">Esta receita não tem cálculo automático pelo peso.</p>
          )}
        </div>
      )}
      {result?.calculated && kg !== null && kg > 40 && (
        <p className="text-sm font-semibold text-cuidado">
          Acima de 40 kg, confira cada dose: nestas contas, só a dipirona tem dose máxima.
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <CopyButton text={edited ?? text} label="Copiar texto" />
        <PrintPrescription title={p.title} text={edited ?? text} category={p.category} cid={p.cid} />
        <button
          type="button"
          onClick={() => {
            setSavedAs(null)
            setEdited(edited === null ? text : null)
          }}
          className={secondaryButton}
        >
          {edited === null ? 'Editar' : 'Descartar edição'}
        </button>
        {edited !== null && !result?.calculated && (
          <button ref={saveRef} type="button" onClick={() => setSaving(true)} className={secondaryButton}>
            Salvar como nova em Minhas
          </button>
        )}
      </div>
      {edited !== null && result?.calculated && (
        <p className="text-sm text-tinta-2">Para salvar como nova em Minhas, edite sem o peso: com ele, o texto traz a dose desta criança.</p>
      )}
      <div role="status" className="empty:hidden">
        {savedAs !== null && (
          <p ref={savedRef} tabIndex={-1}>
            “{savedAs}” salva em Minhas.
          </p>
        )}
      </div>
      {edited === null ? (
        <pre className="font-sans text-base leading-relaxed break-words whitespace-pre-wrap">{text}</pre>
      ) : (
        <Field id={editId} label="Texto editado, só para esta vez">
          <textarea
            id={editId}
            rows={12}
            autoFocus
            value={edited}
            onChange={(e) => setEdited(e.target.value)}
            className={`${inputClass} py-2 leading-relaxed`}
          />
        </Field>
      )}
    </div>
  )
}

function ItemGroup(props: {
  title: string
  items: readonly Item[]
  format: (items: readonly Item[]) => string
  variant: 'primary' | 'secondary'
  level: HeadingLevel
  printable?: { title: string; category: string; cid?: string }
}) {
  const [selected, setSelected] = useState<ReadonlySet<number>>(new Set())
  const headingId = useId()
  const chosen = selected.size ? props.items.filter((_, i) => selected.has(i)) : props.items
  const Heading = props.level === 3 ? 'h3' : 'h4'

  function toggle(index: number) {
    setSelected((current) => {
      const next = new Set(current)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })
  }

  return (
    <section aria-labelledby={headingId} className="mb-6 last:mb-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Heading id={headingId} className="font-semibold">
          {props.title}
        </Heading>
        <div className="flex flex-wrap gap-3">
          <CopyButton
            text={props.format(chosen)}
            label={`Copiar ${chosen.length} ${chosen.length === 1 ? 'item' : 'itens'}`}
            variant={props.variant}
          />
          {props.printable && <PrintPrescription {...props.printable} text={props.format(chosen)} />}
        </div>
      </div>
      <p className="mt-1 text-sm text-tinta-2">
        {selected.size ? `${selected.size} marcado${selected.size === 1 ? '' : 's'}` : 'Sem marcar nada, copia todos.'}
      </p>
      <ul className="mt-2">
        {props.items.map((item, i) => (
          <li key={i} className="border-t border-filete last:border-b">
            <label className="flex min-h-11 cursor-pointer gap-3 py-3">
              <input
                type="checkbox"
                checked={selected.has(i)}
                onChange={() => toggle(i)}
                className="mt-0.5 size-6 flex-none accent-[var(--acento)]"
              />
              <span>
                <span className="block leading-snug font-semibold">{item.drug}</span>
                <span className="mt-0.5 block text-sm text-tinta-2">{item.directions}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  )
}

function PediatricBody(props: { title: string; doses: readonly PediatricDose[]; weightKg: number | null }) {
  return (
    <>
      <ul>
        {props.doses.map((d, i) => (
          <DoseRow key={i} dose={d} weightKg={props.weightKg} />
        ))}
      </ul>
      <div className="mt-6">
        <CopyButton text={pediatricText(props.title, props.doses, props.weightKg)} label="Copiar dose" />
      </div>
      <p className="mt-4 text-sm text-tinta-2">
        Conta igual à do MedDeck: peso × mg/kg, limitada à dose máxima do cálculo; gotas contadas a 20 por ml.
      </p>
    </>
  )
}

function DoseRow({ dose: d, weightKg }: { dose: PediatricDose; weightKg: number | null }) {
  const result = weightKg ? pediatricDose(d, weightKg) : null
  const capped = result && d.maxMg > 0 && weightKg !== null && weightKg * d.mgPerKg > d.maxMg

  return (
    <li className="border-t border-filete py-4 last:border-b">
      <p className="font-semibold">{d.drug}</p>
      {result ? (
        <p className="mt-1">
          <span className="text-[32px] leading-tight font-semibold tabular-nums">{formatDose(result)}</span>{' '}
          <span className="text-tinta-2">por dose, {d.frequency}</span>
        </p>
      ) : (
        <p className="mt-1 text-tinta-2">
          {weightKg ? 'Esta forma não tem cálculo automático: siga a nota abaixo.' : 'Informe o peso acima para calcular a dose.'}
        </p>
      )}
      {capped && (
        <p className="mt-1 text-sm font-semibold text-cuidado">
          Limitada à dose máxima do cálculo: {formatDose({ amount: d.maxMg, unit: 'mg' })}.
        </p>
      )}
      <p className="mt-2 text-sm text-tinta-2">{d.notes}</p>
    </li>
  )
}
