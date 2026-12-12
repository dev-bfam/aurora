import { useState } from 'react'
import { Segmented } from '../../components/Segmented'
import { CATALOG, type CollectionId, COLLECTIONS } from '../../data/catalog'
import { type BrowserState, EMPTY_BROWSER, PrescriptionBrowser } from './PrescriptionBrowser'

export function PrescriptionsSection() {
  const [collection, setCollection] = useState<CollectionId>('adulto')
  const [state, setState] = useState<BrowserState>(EMPTY_BROWSER)

  return (
    <>
      <h1 className="text-2xl leading-tight font-semibold">Receitas</h1>
      <div className="mt-4 mb-4">
        <Segmented
          label="Lista de receitas"
          options={COLLECTIONS}
          value={collection}
          onChange={(next) => {
            setCollection(next)
            setState((current) => ({ ...EMPTY_BROWSER, weight: current.weight }))
          }}
        />
      </div>
      <PrescriptionBrowser
        list={CATALOG[collection]}
        state={state}
        onChange={(patch) => setState((current) => ({ ...current, ...patch }))}
        level={2}
      />
    </>
  )
}
