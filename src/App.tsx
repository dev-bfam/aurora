import { useState } from 'react'
import { Nav } from './components/Nav'
import { PrintProvider } from './lib/print'
import { useRoute } from './lib/useRoute'
import { useShortcuts } from './lib/useShortcuts'
import { CalculatorsSection } from './sections/calculators/CalculatorsSection'
import { DocumentsSection, type DocumentsState, initialDocuments } from './sections/documents/DocumentsSection'
import { MedicineSearch } from './sections/medicines/MedicineSearch'
import { MoreSection } from './sections/more/MoreSection'
import { PrescriptionsSection } from './sections/prescriptions/PrescriptionsSection'
import { initialShift, ShiftSection, type ShiftState } from './sections/shift/ShiftSection'

export function App() {
  const route = useRoute()
  useShortcuts(route.section)
  const [shift, setShift] = useState<ShiftState>(initialShift)
  const [documents, setDocuments] = useState<DocumentsState>(initialDocuments)
  const wide = route.section === 'plantao' || route.section === 'receitas'

  return (
    <PrintProvider>
      <div className="min-h-dvh lg:grid lg:grid-cols-[224px_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
        <header className="sticky top-0 z-20 flex h-[52px] items-center justify-between border-b border-filete bg-barra px-4 lg:col-span-2">
          <span className="text-xl font-semibold">Aurora</span>
          <MedicineSearch iconOnly />
        </header>
        <Nav current={route.section} />
        <main className={`mx-auto w-full max-w-3xl px-4 pt-6 pb-[calc(96px+env(safe-area-inset-bottom))] lg:pb-12 ${wide ? 'lg:max-w-[112rem] lg:px-8' : ''}`}>
          {route.section === 'plantao' ? (
            <ShiftSection state={shift} onChange={(patch) => setShift((current) => ({ ...current, ...patch }))} />
          ) : route.section === 'receitas' ? (
            <PrescriptionsSection />
          ) : route.section === 'calculos' ? (
            <CalculatorsSection id={route.id} />
          ) : route.section === 'documentos' ? (
            <DocumentsSection state={documents} onChange={(patch) => setDocuments((current) => ({ ...current, ...patch }))} />
          ) : (
            <MoreSection />
          )}
        </main>
      </div>
    </PrintProvider>
  )
}
