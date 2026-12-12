import { useLayoutEffect, useRef, useState } from 'react'
import { Icon } from '../../components/Icon'
import { findPrescription, type CollectionId } from '../../data/catalog'
import { PrescriptionDetail } from './PrescriptionDetail'
import { PrescriptionList } from './PrescriptionList'

export type ListState = { collection: CollectionId; query: string; category: string; weight: string }

export function PrescriptionsSection({ id }: { id?: string }) {
  const [state, setState] = useState<ListState>({ collection: 'minhas', query: '', category: '', weight: '' })
  const listScroll = useRef(0)
  const update = (patch: Partial<ListState>) => setState((current) => ({ ...current, ...patch }))

  useLayoutEffect(() => {
    window.scrollTo(0, id ? 0 : listScroll.current)
  }, [id])

  if (!id) return <PrescriptionList state={state} onChange={update} onOpen={() => (listScroll.current = window.scrollY)} />

  const prescription = findPrescription(id)
  if (!prescription) {
    return (
      <>
        <BackLink />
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

export function BackLink() {
  return (
    <a href="#/receitas" className="-ml-1 inline-flex min-h-11 items-center gap-1 rounded-sm pr-2 text-acento hover:underline">
      <Icon name="voltar" />
      Receitas
    </a>
  )
}
