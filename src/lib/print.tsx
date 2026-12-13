import { createContext, type ReactNode, useContext, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

// Imprime uma folha montada pelo React: o app some na impressão e só a folha aparece.
// Não usa iframe nem HTML montado em texto, então nada digitado vira código na página.
// Se o navegador não avisar o fim da impressão, a folha seguinte de um Ctrl+P comum
// seria a do paciente anterior: por isso uma impressão que o app não pediu descarta a folha.

const REQUEST_WINDOW_MS = 10_000

const PrintContext = createContext<(sheet: ReactNode) => void>(() => {
  throw new Error('usePrint fora do PrintProvider')
})

export function PrintProvider({ children }: { children: ReactNode }) {
  const [sheet, setSheet] = useState<ReactNode>(null)
  const requestedAt = useRef(0)

  useEffect(() => {
    const dropUnrequested = () => {
      if (Date.now() - requestedAt.current > REQUEST_WINDOW_MS) flushSync(() => setSheet(null))
    }
    window.addEventListener('beforeprint', dropUnrequested)
    return () => window.removeEventListener('beforeprint', dropUnrequested)
  }, [])

  useEffect(() => {
    if (!sheet) return
    const clear = () => setSheet(null)
    window.addEventListener('afterprint', clear, { once: true })
    requestedAt.current = Date.now()
    window.print()
    return () => window.removeEventListener('afterprint', clear)
  }, [sheet])

  return (
    <PrintContext value={setSheet}>
      <div className={sheet ? 'print:hidden' : undefined}>{children}</div>
      {sheet && (
        <div className="hidden bg-white leading-[normal] text-black print:block">
          <style>{'@page { size: A4; margin: 0 }'}</style>
          {sheet}
        </div>
      )}
    </PrintContext>
  )
}

export function usePrint(): (sheet: ReactNode) => void {
  return useContext(PrintContext)
}
