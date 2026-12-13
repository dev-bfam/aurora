import { useId, useMemo, useRef } from 'react'
import { flushSync } from 'react-dom'
import { CategoryLabel } from '../../components/CategoryLabel'
import { Choices, type Tone } from '../../components/Choices'
import { Field, inputClass } from '../../components/Field'
import { Icon } from '../../components/Icon'
import { categoriesOf, filterPrescriptions } from '../../data/catalog'
import type { Prescription } from '../../data/types'
import { formatDose, parseWeight, pediatricDose } from '../../domain/pediatricDose'
import { favoritesFirst } from '../../lib/favorites'
import { useFavorites } from '../../lib/useFavorites'
import { SEARCH_INPUT_ID } from '../../lib/useShortcuts'
import { PrescriptionBody } from './PrescriptionBody'
import { WeightField } from './WeightField'

export type BrowserState = { query: string; category: string; weight: string; open: readonly string[] }

export const EMPTY_BROWSER: BrowserState = { query: '', category: '', weight: '', open: [] }

const FAVORITES = '__favoritas__'

const CATEGORY_TONE: Readonly<Record<string, Tone>> = {
  DOR: 'rosa',
  IVAS: 'ciano',
  GECA: 'ambar',
  ITU: 'verde',
  GINECO: 'violeta',
  ATBS: 'ambar',
}

type Props = {
  list: readonly Prescription[]
  state: BrowserState
  onChange: (patch: Partial<BrowserState>) => void
  level: 2 | 3
}

export function PrescriptionBrowser({ list, state, onChange, level }: Props) {
  const categories = useMemo(
    () => [
      { id: '', label: 'Todas' },
      { id: FAVORITES, label: 'Favoritos' },
      ...categoriesOf(list).map((c) => ({ id: c, label: c, tone: CATEGORY_TONE[c], lit: c in CATEGORY_TONE })),
    ],
    [list],
  )
  const [favorites, toggleFavorite] = useFavorites()
  const onlyFavorites = state.category === FAVORITES
  const found = useMemo(() => {
    const base = onlyFavorites ? list.filter((p) => favorites.has(p.id)) : list
    const matched = filterPrescriptions(base, { query: state.query, category: onlyFavorites ? '' : state.category })
    return favoritesFirst(matched, favorites)
  }, [list, state.query, state.category, onlyFavorites, favorites])
  const hasPediatric = useMemo(() => list.some((p) => p.kind === 'pediatric'), [list])
  const weightKg = parseWeight(state.weight)
  const countRef = useRef<HTMLParagraphElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const clearRef = useRef<HTMLButtonElement>(null)
  const pickCategory = (category: string) => {
    onChange({ category })
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    requestAnimationFrame(() => countRef.current?.scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'auto' }))
  }
  const toggle = (id: string) =>
    onChange({ open: state.open.includes(id) ? state.open.filter((o) => o !== id) : [...state.open, id] })

  function favorite(id: string, index: number) {
    const leavesList = onlyFavorites && favorites.has(id)
    flushSync(() => toggleFavorite(id))
    if (!leavesList) return
    const stars = listRef.current?.querySelectorAll<HTMLButtonElement>('button[aria-pressed]') ?? []
    ;(stars[Math.min(index, stars.length - 1)] ?? clearRef.current)?.focus()
  }

  return (
    <>
      <div className="grid gap-4">
        <Field id={SEARCH_INPUT_ID} label="Buscar">
          <input
            ref={searchRef}
            id={SEARCH_INPUT_ID}
            type="search"
            autoComplete="off"
            value={state.query}
            onChange={(e) => onChange({ query: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && state.query) {
                e.preventDefault()
                onChange({ query: '' })
              }
            }}
            className={inputClass}
          />
        </Field>
        <Choices
          label="Categoria"
          options={categories}
          isPressed={(id) => id === state.category}
          onPress={pickCategory}
        />
        {hasPediatric && <WeightField value={state.weight} onChange={(weight) => onChange({ weight })} />}
      </div>

      <p ref={countRef} aria-live="polite" className="mt-6 scroll-mt-16 text-sm text-tinta-2">
        {found.length} {found.length === 1 ? 'receita' : 'receitas'}
      </p>
      {found.length > 0 ? (
        <ul ref={listRef} className="mt-2">
          {found.map((p, i) => (
            <Row
              key={p.id}
              prescription={p}
              weightKg={weightKg}
              open={state.open.includes(p.id)}
              onToggle={() => toggle(p.id)}
              favorite={favorites.has(p.id)}
              onFavorite={() => favorite(p.id, i)}
              level={level}
            />
          ))}
        </ul>
      ) : (
        <div className="mt-2 border-t border-filete pt-4">
          <p>
            {onlyFavorites && !state.query
              ? 'Nenhuma favorita nesta lista ainda. Toque na estrela ao lado de uma receita para marcá-la.'
              : 'Nenhuma receita encontrada com essa busca.'}
          </p>
          <button
            ref={clearRef}
            type="button"
            onClick={() => {
              onChange({ query: '', category: '' })
              searchRef.current?.focus()
            }}
            className="mt-3 min-h-11 rounded-sm border border-tinta-2 px-4 font-semibold hover:bg-filete"
          >
            Limpar busca e categoria
          </button>
        </div>
      )}
    </>
  )
}

type RowProps = {
  prescription: Prescription
  weightKg: number | null
  open: boolean
  onToggle: () => void
  favorite: boolean
  onFavorite: () => void
  level: 2 | 3
}

function Row({ prescription: p, weightKg, open, onToggle, favorite, onFavorite, level }: RowProps) {
  const panelId = useId()
  const firstDose = p.kind === 'pediatric' ? p.doses[0] : undefined
  const dose = firstDose && weightKg ? pediatricDose(firstDose, weightKg) : null
  const Heading = level === 2 ? 'h2' : 'h3'

  return (
    <li className="border-t border-filete last:border-b">
      <div className="flex items-start gap-1">
        <Heading className="min-w-0 flex-1">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={onToggle}
            className="flex w-full items-start gap-3 py-3 text-left transition-colors duration-100 hover:bg-barra"
          >
            <span className="flex-1">
              <span className="block leading-snug font-semibold">{p.title}</span>
              <span className="mt-0.5 flex flex-wrap gap-x-4 text-sm font-normal text-tinta-2">
                <CategoryLabel prescription={p} />
                {p.cid && <span>CID {p.cid}</span>}
                {p.route && <span>{p.route}</span>}
                {dose && firstDose && (
                  <span className="font-semibold text-tinta">
                    {formatDose(dose)}, {firstDose.frequency}
                  </span>
                )}
              </span>
            </span>
            <span className={`mt-0.5 text-tinta-2 transition-transform duration-100 ${open ? 'rotate-180' : ''}`}>
              <Icon name="abrir" />
            </span>
          </button>
        </Heading>
        <button
          type="button"
          aria-pressed={favorite}
          aria-label={`Favorita: ${p.title}`}
          onClick={onFavorite}
          className="mt-0.5 inline-flex size-11 flex-none items-center justify-center rounded-sm text-tinta-2 hover:bg-barra hover:text-tinta aria-pressed:text-cuidado"
        >
          <Icon name="estrela" filled={favorite} />
        </button>
      </div>
      <div id={panelId} hidden={!open} className="pt-1 pb-6">
        {open && <PrescriptionBody prescription={p} weightKg={weightKg} level={level === 2 ? 3 : 4} />}
      </div>
    </li>
  )
}
