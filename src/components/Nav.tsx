import { routeHref, type Section } from '../lib/route'
import { Icon } from './Icon'

const ITEMS: { section: Section; label: string }[] = [
  { section: 'receitas', label: 'Receitas' },
  { section: 'condutas', label: 'Condutas' },
  { section: 'calculos', label: 'Cálculos' },
  { section: 'pacientes', label: 'Pacientes' },
  { section: 'mais', label: 'Mais' },
]

export function Nav({ current }: { current: Section }) {
  return (
    <nav
      aria-label="Seções"
      className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 border-t border-filete bg-barra pb-[env(safe-area-inset-bottom)] lg:sticky lg:top-[52px] lg:flex lg:h-[calc(100dvh-52px)] lg:flex-col lg:gap-1 lg:border-t-0 lg:border-r lg:p-3"
    >
      {ITEMS.map((item) => (
        <a
          key={item.section}
          href={routeHref({ section: item.section })}
          aria-current={item.section === current ? 'page' : undefined}
          className="flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-sm px-0.5 text-[13px] text-tinta-2 transition-colors duration-100 hover:text-tinta aria-[current=page]:font-semibold aria-[current=page]:text-acento lg:min-h-11 lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:text-base lg:hover:bg-filete"
        >
          <Icon name={item.section} />
          {item.label}
        </a>
      ))}
    </nav>
  )
}
