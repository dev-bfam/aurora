import { useMemo } from 'react'
import { Field, inputClass } from '../../components/Field'
import { CategoryLabel } from '../../components/CategoryLabel'
import { Segmented } from '../../components/Segmented'
import { CATALOG, categoriesOf, COLLECTIONS, filterPrescriptions } from '../../data/catalog'
import type { Prescription } from '../../data/types'
import { formatDose, parseWeight, pediatricDose } from '../../domain/pediatricDose'
import { routeHref } from '../../lib/route'
import type { ListState } from './PrescriptionsSection'
import { WeightField } from './WeightField'

type Props = { state: ListState; onChange: (patch: Partial<ListState>) => void; onOpen: () => void }

export function PrescriptionList({ state, onChange, onOpen }: Props) {
  const list = CATALOG[state.collection]
  const categories = useMemo(() => categoriesOf(list), [list])
  const found = useMemo(
    () => filterPrescriptions(list, { query: state.query, category: state.category }),
    [list, state.query, state.category],
  )
  const weightKg = parseWeight(state.weight)

  return (
    <>
      <h1 className="text-2xl leading-tight font-semibold">Receitas</h1>
      <div className="mt-4 grid gap-4">
        <Segmented
          label="Lista de receitas"
          options={COLLECTIONS}
          value={state.collection}
          onChange={(collection) => onChange({ collection, category: '' })}
        />
        <Field id="busca" label="Buscar">
          <input
            id="busca"
            type="search"
            autoComplete="off"
            value={state.query}
            onChange={(e) => onChange({ query: e.target.value })}
            className={inputClass}
          />
        </Field>
        <div className="flex flex-wrap items-start gap-4">
          <div className="min-w-[12em] flex-1">
            <Field id="categoria" label="Categoria">
              <select
                id="categoria"
                value={state.category}
                onChange={(e) => onChange({ category: e.target.value })}
                className={inputClass}
              >
                <option value="">Todas</option>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
          </div>
          {state.collection === 'pediatria' && (
            <WeightField value={state.weight} onChange={(weight) => onChange({ weight })} />
          )}
        </div>
      </div>

      <p aria-live="polite" className="mt-6 text-sm text-tinta-2">
        {found.length} {found.length === 1 ? 'receita' : 'receitas'}
      </p>
      {found.length > 0 ? (
        <ul className="mt-2" onClick={onOpen}>
          {found.map((p) => (
            <Row key={p.id} prescription={p} weightKg={weightKg} />
          ))}
        </ul>
      ) : (
        <div className="mt-2 border-t border-filete pt-4">
          <p>Nenhuma receita encontrada com essa busca.</p>
          <button
            type="button"
            onClick={() => onChange({ query: '', category: '' })}
            className="mt-3 min-h-11 rounded-sm border border-tinta-2 px-4 font-semibold hover:bg-filete"
          >
            Limpar busca e categoria
          </button>
        </div>
      )}
    </>
  )
}

function Row({ prescription: p, weightKg }: { prescription: Prescription; weightKg: number | null }) {
  const firstDose = p.kind === 'pediatric' ? p.doses[0] : undefined
  const dose = firstDose && weightKg ? pediatricDose(firstDose, weightKg) : null

  return (
    <li className="border-t border-filete last:border-b">
      <a
        href={routeHref({ section: 'receitas', id: p.id })}
        className="block py-3 transition-colors duration-100 hover:bg-barra"
      >
        <span className="block leading-snug font-semibold">{p.title}</span>
        <span className="mt-0.5 flex flex-wrap gap-x-4 text-sm text-tinta-2">
          <CategoryLabel prescription={p} />
          {p.route && <span>{p.route}</span>}
          {dose && firstDose && (
            <span className="font-semibold text-tinta">
              {formatDose(dose)}, {firstDose.frequency}
            </span>
          )}
        </span>
      </a>
    </li>
  )
}
