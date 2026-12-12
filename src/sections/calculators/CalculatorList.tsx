import { routeHref } from '../../lib/route'
import { GROUPS } from './catalog'

export function CalculatorList({ onOpen }: { onOpen: () => void }) {
  return (
    <>
      <h1 className="text-2xl leading-tight font-semibold">Cálculos</h1>
      <div onClick={onOpen}>
        {GROUPS.map((group) => (
          <section key={group.title} aria-labelledby={`grupo-${group.title}`} className="mt-6">
            <h2 id={`grupo-${group.title}`} className="text-sm font-semibold text-tinta-2">
              {group.title}
            </h2>
            <ul className="mt-1">
              {group.calculators.map((c) => (
                <li key={c.id} className="border-t border-filete last:border-b">
                  <a
                    href={routeHref({ section: 'calculos', id: c.id })}
                    className="block py-3 transition-colors duration-100 hover:bg-barra"
                  >
                    <span className="block leading-snug font-semibold">{c.title}</span>
                    <span className="mt-0.5 block text-sm text-tinta-2">{c.description}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}
