import { useId, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { CategoryLabel } from '../../components/CategoryLabel'
import { Choices, type Tone } from '../../components/Choices'
import { Field, inputClass } from '../../components/Field'
import { secondaryButton } from '../../components/buttonStyles'
import { Icon } from '../../components/Icon'
import { categoriesOf, filterPrescriptions } from '../../data/catalog'
import type { CollectionId } from '../../data/catalog'
import { originalOf } from '../../data/content'
import type { Prescription } from '../../data/types'
import { findLog, type ItemStatus, statusOf } from '../../domain/edits'
import { formatDose, parseWeight, pediatricDose } from '../../domain/pediatricDose'
import { undoLast, useEditsState } from '../../lib/editsStore'
import { favoritesFirst, useFavorites } from '../../lib/favorites'
import { byText, useOrdered } from '../../lib/order'
import { SEARCH_INPUT_ID } from '../../lib/useShortcuts'
import { ItemEditor } from '../editor/ItemEditor'
import { NewItem } from '../editor/NewItem'
import { PrescriptionBody } from './PrescriptionBody'
import { WeightField } from './WeightField'

export type BrowserState = { query: string; category: string; weight: string; open: readonly string[] }

export const EMPTY_BROWSER: BrowserState = { query: '', category: '', weight: '', open: [] }

const FAVORITES = '__favoritas__'
const NEW_KIND = { minhas: 'text', adulto: 'structured', pediatria: 'pediatric' } as const

const CATEGORY_TONE: Readonly<Record<string, Tone>> = {
  DOR: 'rosa',
  IVAS: 'ciano',
  GECA: 'ambar',
  ITU: 'verde',
  GINECO: 'violeta',
  ATBS: 'ambar',
}

type Props = {
  collection: CollectionId
  list: readonly Prescription[]
  state: BrowserState
  onChange: (patch: Partial<BrowserState>) => void
  level: 2 | 3
}

export function PrescriptionBrowser({ collection, list, state, onChange, level }: Props) {
  const names = useOrdered(`categorias:${collection}`, useMemo(() => categoriesOf(list), [list]), byText)
  const categories = useMemo(
    () => [
      { id: '', label: 'Todas' },
      { id: FAVORITES, label: 'Favoritos' },
      ...names.map((c) => ({ id: c, label: c, tone: CATEGORY_TONE[c], lit: c in CATEGORY_TONE })),
    ],
    [names],
  )
  const [favorites, toggleFavorite] = useFavorites()
  const { edits } = useEditsState()
  const [notice, setNotice] = useState<{ item?: Prescription; text: string } | null>(null)
  const noticeRef = useRef<HTMLParagraphElement>(null)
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
    let saved = false
    flushSync(() => {
      saved = toggleFavorite(id)
      if (!saved) setNotice({ text: 'Não deu para guardar a favorita neste aparelho.' })
    })
    if (!saved) return noticeRef.current?.focus()
    if (!leavesList) return
    const stars = listRef.current?.querySelectorAll<HTMLButtonElement>('button[data-star]') ?? []
    ;(stars[Math.min(index, stars.length - 1)] ?? clearRef.current)?.focus()
  }

  function focusItem(id: string): boolean {
    const button = listRef.current?.querySelector<HTMLButtonElement>(`[data-item="${CSS.escape(id)}"]`)
    button?.focus()
    return Boolean(button)
  }

  function announce(item: Prescription, text: string) {
    flushSync(() => setNotice({ item, text }))
    noticeRef.current?.focus()
  }

  function showItem(item: Prescription, filter: Partial<BrowserState>) {
    flushSync(() => onChange({ ...filter, open: [...state.open.filter((o) => o !== item.id), item.id] }))
    if (!focusItem(item.id)) announce(item, `“${item.title}” ficou fora da lista mostrada.`)
  }

  function undoGone(item: Prescription) {
    if (!undoLast(collection, item.id)) return announce(item, 'Não deu para desfazer neste aparelho.')
    flushSync(() => {
      setNotice(null)
      onChange({ open: [...state.open.filter((o) => o !== item.id), item.id] })
    })
    if (!focusItem(item.id)) searchRef.current?.focus()
  }

  function statusFor(id: string): ItemStatus | null {
    return statusOf(findLog(edits, collection, id), originalOf(collection, id) !== null)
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
            className={`${inputClass} max-w-3xl`}
          />
        </Field>
        <Choices
          label="Categoria"
          options={categories}
          isPressed={(id) => id === state.category}
          onPress={pickCategory}
          dense
        />
        {hasPediatric && <WeightField value={state.weight} onChange={(weight) => onChange({ weight })} />}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p ref={countRef} aria-live="polite" className="scroll-mt-16 text-sm text-tinta-2">
          {found.length} {found.length === 1 ? 'receita' : 'receitas'}
        </p>
        <NewItem
          collection={collection}
          label="+ Nova receita"
          heading="Nova receita"
          kind={NEW_KIND[collection]}
          defaultCategory={names.includes(state.category) ? state.category : ''}
          categories={names}
          onCreated={(item) => showItem(item, { query: '', category: state.category === '' ? '' : item.category })}
        />
      </div>
      <div role="status" className="empty:hidden">
        {notice && (
          <p ref={noticeRef} tabIndex={-1} className="mt-3 flex flex-wrap items-center gap-3">
            <span>{notice.text}</span>
            {notice.item && (
              <button type="button" onClick={() => notice.item && undoGone(notice.item)} className={secondaryButton}>
                Desfazer
              </button>
            )}
          </p>
        )}
      </div>
      {found.length > 0 ? (
        <ul ref={listRef} className="mt-2 border-t border-filete lg:grid lg:grid-cols-[repeat(auto-fill,minmax(19rem,1fr))] lg:gap-x-8">
          {found.map((p, i) => (
            <Row
              key={p.id}
              prescription={p}
              collection={collection}
              status={statusFor(p.id)}
              categories={names}
              onGone={announce}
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
            className={`${secondaryButton} mt-3`}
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
  collection: CollectionId
  status: ItemStatus | null
  categories: readonly string[]
  onGone: (item: Prescription, text: string) => void
  weightKg: number | null
  open: boolean
  onToggle: () => void
  favorite: boolean
  onFavorite: () => void
  level: 2 | 3
}

function Row({ prescription: p, collection, status, categories, onGone, weightKg, open, onToggle, favorite, onFavorite, level }: RowProps) {
  const panelId = useId()
  const firstDose = p.kind === 'pediatric' ? p.doses[0] : undefined
  const dose = firstDose && weightKg ? pediatricDose(firstDose, weightKg) : null
  const Heading = level === 2 ? 'h2' : 'h3'

  return (
    <li className={`border-b border-filete ${open ? 'lg:col-span-full' : ''}`}>
      <div className="flex max-w-3xl items-start gap-1">
        <Heading className="min-w-0 flex-1">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            data-item={p.id}
            onClick={onToggle}
            className="flex w-full items-start gap-3 py-3 text-left transition-colors duration-100 hover:bg-barra"
          >
            <span className="flex-1">
              <span className="block leading-snug font-semibold">{p.title}</span>
              <span className="mt-0.5 flex flex-wrap gap-x-4 text-sm font-normal text-tinta-2">
                <CategoryLabel prescription={p} mine={collection === 'minhas'} />
                {status && <span className="font-semibold text-tinta">{status === 'nova' ? 'Nova' : 'Alterada'}</span>}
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
          data-star
          onClick={onFavorite}
          className="mt-0.5 inline-flex size-11 flex-none items-center justify-center rounded-sm text-tinta-2 hover:bg-barra hover:text-tinta aria-pressed:text-cuidado"
        >
          <Icon name="estrela" filled={favorite} />
        </button>
      </div>
      <div id={panelId} hidden={!open} className="max-w-3xl pt-1 pb-6">
        {open && (
          <ItemEditor collection={collection} item={p} categories={categories} onGone={onGone}>
            <PrescriptionBody prescription={p} weightKg={weightKg} level={level === 2 ? 3 : 4} />
          </ItemEditor>
        )}
      </div>
    </li>
  )
}
