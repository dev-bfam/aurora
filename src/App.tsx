import { Nav } from './components/Nav'
import type { Section } from './lib/route'
import { useRoute } from './lib/useRoute'
import { CalculatorsSection } from './sections/calculators/CalculatorsSection'
import { PrescriptionsSection } from './sections/prescriptions/PrescriptionsSection'

const TITLES: Record<Section, string> = {
  receitas: 'Receitas',
  condutas: 'Condutas',
  calculos: 'Cálculos',
  pacientes: 'Pacientes',
  mais: 'Mais',
}

export function App() {
  const route = useRoute()

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[224px_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
      <header className="sticky top-0 z-20 flex h-[52px] items-center border-b border-filete bg-barra px-4 lg:col-span-2">
        <span className="text-xl font-semibold">Aurora</span>
      </header>
      <Nav current={route.section} />
      <main className="mx-auto w-full max-w-3xl px-4 pt-6 pb-[calc(96px+env(safe-area-inset-bottom))] lg:pb-12">
        {route.section === 'receitas' ? (
          <PrescriptionsSection id={route.id} />
        ) : route.section === 'calculos' ? (
          <CalculatorsSection id={route.id} />
        ) : (
          <>
            <h1 className="text-2xl leading-tight font-semibold">{TITLES[route.section]}</h1>
            <p className="mt-2 text-tinta-2">Esta parte ainda está sendo construída.</p>
          </>
        )}
      </main>
    </div>
  )
}
