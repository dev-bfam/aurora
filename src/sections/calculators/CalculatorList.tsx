import { Segmented } from '../../components/Segmented'
import { SCORES } from '../../domain/scores'
import { byId, useOrdered } from '../../lib/order'
import { routeHref } from '../../lib/route'
import { type CalculatorDef, GROUPS } from './catalog'

export type Tab = 'calculadoras' | 'escores'

const TABS = [
  { id: 'calculadoras', label: 'Calculadoras' },
  { id: 'escores', label: 'Escores' },
] as const

type Entry = { id: string; title: string; description: string }

export function CalculatorList({ tab, onTab, onOpen }: { tab: Tab; onTab: (tab: Tab) => void; onOpen: () => void }) {
  const scores = useOrdered('escores', SCORES, byId)
  return (
    <>
      <h1 className="text-2xl leading-tight font-semibold">Cálculos</h1>
      <div className="mt-4">
        <Segmented label="Tipo de cálculo" options={TABS} value={tab} onChange={onTab} />
      </div>
      <div onClick={onOpen}>
        {tab === 'escores' ? (
          <Entries entries={scores} className="mt-6" />
        ) : (
          GROUPS.map((group) => <Group key={group.title} title={group.title} calculators={group.calculators} />)
        )}
      </div>
    </>
  )
}

function Group({ title, calculators }: { title: string; calculators: readonly CalculatorDef[] }) {
  const entries = useOrdered(`calculadoras:${title}`, calculators, byId)
  return (
    <section aria-label={title} className="mt-6">
      <h2 className="text-sm font-semibold text-tinta-2">{title}</h2>
      <Entries entries={entries} className="mt-1" />
    </section>
  )
}

function Entries({ entries, className }: { entries: readonly Entry[]; className: string }) {
  return (
    <ul className={className}>
      {entries.map((e) => (
        <li key={e.id} className="border-t border-filete last:border-b">
          <a href={routeHref({ section: 'calculos', id: e.id })} className="block py-3 transition-colors duration-100 hover:bg-barra">
            <span className="block leading-snug font-semibold">{e.title}</span>
            <span className="mt-0.5 block text-sm text-tinta-2">{e.description}</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
