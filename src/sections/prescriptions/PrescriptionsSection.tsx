import { useState } from 'react'
import { BackLink } from '../../components/BackLink'
import { findPrescription, type CollectionId } from '../../data/catalog'
import { useListScroll } from '../../lib/useListScroll'
import { PrescriptionDetail } from './PrescriptionDetail'
import { PrescriptionList } from './PrescriptionList'

export type ListState = { collection: CollectionId; query: string; category: string; weight: string }

export function PrescriptionsSection({ id }: { id?: string }) {
  const [state, setState] = useState<ListState>({ collection: 'minhas', query: '', category: '', weight: '' })
  const rememberScroll = useListScroll(id)
  const update = (patch: Partial<ListState>) => setState((current) => ({ ...current, ...patch }))

  if (!id) return <PrescriptionList state={state} onChange={update} onOpen={rememberScroll} />

  const prescription = findPrescription(id)
  if (!prescription) {
    return (
      <>
        <BackLink href="#/receitas" label="Receitas" />
        <h1 className="mt-2 text-2xl leading-tight font-semibold">Receita não encontrada</h1>
        <p className="mt-2 text-tinta-2">O endereço aponta para uma receita que não existe mais. Volte para a lista e busque pelo nome.</p>
      </>
    )
  }
  return (
    <PrescriptionDetail
      key={prescription.id}
      prescription={prescription}
      weight={state.weight}
      onWeightChange={(weight) => update({ weight })}
    />
  )
}
