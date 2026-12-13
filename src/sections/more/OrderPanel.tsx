import { useId, useMemo, useState } from 'react'
import { secondaryButton, smallButton } from '../../components/buttonStyles'
import { Field, inputClass } from '../../components/Field'
import { categoriesOf, CONDUCT_CATEGORY } from '../../data/catalog'
import { LIST_NAME } from '../../data/content'
import { moved, ordered } from '../../domain/order'
import { SCORES } from '../../domain/scores'
import { useContent } from '../../lib/editsStore'
import { orderOf, orderStore, withOrder } from '../../lib/order'
import { GROUPS } from '../calculators/catalog'

type Entry = { key: string; label: string }
type List = { key: string; label: string; entries: readonly Entry[] }

const FAILED = 'Não deu para guardar neste aparelho.'

function named(items: readonly { id: string; title: string }[]): Entry[] {
  return items.map((i) => ({ key: i.id, label: i.title }))
}

function useLists(): List[] {
  const content = useContent()
  return useMemo(() => {
    const categories = (['minhas', 'adulto', 'pediatria'] as const).map((c) => ({
      key: `categorias:${c}`,
      label: `Categorias de ${LIST_NAME[c]}`,
      entries: categoriesOf(content[c]).map((name) => ({ key: name, label: name })),
    }))
    return [
      ...categories,
      { key: 'modelos:exames', label: 'Modelos de exame físico', entries: named(content.exames) },
      { key: 'modelos:condutas', label: 'Modelos de conduta', entries: named(content.minhas.filter((p) => p.category === CONDUCT_CATEGORY)) },
      ...GROUPS.map((g) => ({ key: `calculadoras:${g.title}`, label: `Calculadoras: ${g.title}`, entries: named(g.calculators) })),
      { key: 'escores', label: 'Escores', entries: named(SCORES) },
    ]
  }, [content])
}

export function OrderPanel() {
  const lists = useLists()
  const orders = orderStore.use()
  const [chosen, setChosen] = useState(lists[0]?.key ?? '')
  const [message, setMessage] = useState('')
  const selectId = useId()
  const list = lists.find((l) => l.key === chosen) ?? lists[0]
  if (!list) return null
  const listKey = list.key
  const entries = ordered(list.entries, orderOf(orders, listKey), (e) => e.key)

  function move(index: number, step: -1 | 1) {
    const target = index + step
    const entry = entries[index]
    if (!entry || target < 0 || target >= entries.length) return
    const keys = moved(entries.map((e) => e.key), index, step)
    const ok = orderStore.update((current) => withOrder(current, listKey, keys))
    setMessage(ok ? `“${entry.label}” agora é o ${target + 1}º de ${entries.length}.` : FAILED)
  }

  function reset() {
    const ok = orderStore.update((current) => withOrder(current, listKey, []))
    setMessage(ok ? 'Voltou à ordem original.' : FAILED)
  }

  return (
    <section aria-labelledby="ordem-titulo" className="mt-10">
      <h2 id="ordem-titulo" className="text-xl font-semibold">
        Ordem
      </h2>
      <p className="mt-3 text-tinta-2">Escolha a lista e mude a ordem dos botões. Vale para este aparelho.</p>
      <div className="mt-4 max-w-md">
        <Field id={selectId} label="Lista">
          <select
            id={selectId}
            value={list.key}
            onChange={(e) => {
              setChosen(e.target.value)
              setMessage('')
            }}
            className={inputClass}
          >
            {lists.map((l) => (
              <option key={l.key} value={l.key}>
                {l.label}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <ol className="mt-4">
        {entries.map((entry, i) => (
          <li key={entry.key} className="flex items-center justify-between gap-3 border-t border-filete py-2 last:border-b">
            <span className="min-w-0 break-words">{entry.label}</span>
            <span className="flex flex-none gap-2">
              <button type="button" aria-label={`Subir ${entry.label}`} aria-disabled={i === 0} onClick={() => move(i, -1)} className={`${smallButton} aria-disabled:opacity-50`}>
                Subir
              </button>
              <button type="button" aria-label={`Descer ${entry.label}`} aria-disabled={i === entries.length - 1} onClick={() => move(i, 1)} className={`${smallButton} aria-disabled:opacity-50`}>
                Descer
              </button>
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-4">
        <button type="button" onClick={reset} className={secondaryButton}>
          Voltar à ordem original
        </button>
      </div>
      <p role="status" className="mt-3 empty:hidden">
        {message}
      </p>
    </section>
  )
}
