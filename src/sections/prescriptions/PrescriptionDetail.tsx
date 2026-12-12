import { useId, useState } from 'react'
import { CopyButton } from '../../components/CopyButton'
import { CategoryLabel } from '../../components/CategoryLabel'
import type { Item, PediatricDose, Prescription } from '../../data/types'
import { emergencyText, homeText, pediatricText } from '../../domain/copyText'
import { formatDose, parseWeight, pediatricDose } from '../../domain/pediatricDose'
import { BackLink } from '../../components/BackLink'
import { WeightField } from './WeightField'

type Props = { prescription: Prescription; weight: string; onWeightChange: (weight: string) => void }

export function PrescriptionDetail({ prescription: p, weight, onWeightChange }: Props) {
  return (
    <article>
      <BackLink href="#/receitas" label="Receitas" />
      <p className="mt-2 flex flex-wrap gap-x-4 text-sm text-tinta-2">
        <CategoryLabel prescription={p} />
        {p.cid && <span>CID {p.cid}</span>}
        {p.route && <span>{p.route}</span>}
      </p>
      <h1 className="mt-1 text-2xl leading-tight font-semibold">{p.title}</h1>
      <div className="mt-6">
        {p.kind === 'structured' && (
          <>
            {p.emergency.length > 0 && (
              <ItemGroup title="Pronto-socorro (IV/IM)" items={p.emergency} format={emergencyText} variant="secondary" />
            )}
            {p.home.length > 0 && <ItemGroup title="Receita para casa" items={p.home} format={homeText} variant="primary" />}
          </>
        )}
        {p.kind === 'text' && (
          <>
            <CopyButton text={p.text} label="Copiar texto" />
            <pre className="mt-4 font-sans text-base leading-relaxed break-words whitespace-pre-wrap">{p.text}</pre>
          </>
        )}
        {p.kind === 'pediatric' && (
          <PediatricBody title={p.title} doses={p.doses} weight={weight} onWeightChange={onWeightChange} />
        )}
      </div>
    </article>
  )
}

function ItemGroup(props: {
  title: string
  items: readonly Item[]
  format: (items: readonly Item[]) => string
  variant: 'primary' | 'secondary'
}) {
  const [selected, setSelected] = useState<ReadonlySet<number>>(new Set())
  const headingId = useId()
  const chosen = selected.size ? props.items.filter((_, i) => selected.has(i)) : props.items

  function toggle(index: number) {
    setSelected((current) => {
      const next = new Set(current)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })
  }

  return (
    <section aria-labelledby={headingId} className="mb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={headingId} className="font-semibold">
          {props.title}
        </h2>
        <CopyButton
          text={props.format(chosen)}
          label={`Copiar ${chosen.length} ${chosen.length === 1 ? 'item' : 'itens'}`}
          variant={props.variant}
        />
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

function PediatricBody(props: {
  title: string
  doses: readonly PediatricDose[]
  weight: string
  onWeightChange: (weight: string) => void
}) {
  const weightKg = parseWeight(props.weight)

  return (
    <>
      <WeightField value={props.weight} onChange={props.onWeightChange} />
      <ul className="mt-6">
        {props.doses.map((d, i) => (
          <DoseRow key={i} dose={d} weightKg={weightKg} />
        ))}
      </ul>
      <div className="mt-6">
        <CopyButton text={pediatricText(props.title, props.doses, weightKg)} label="Copiar dose" />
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
          {weightKg ? 'Esta forma não tem cálculo automático: siga a nota abaixo.' : 'Informe o peso para calcular a dose.'}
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
