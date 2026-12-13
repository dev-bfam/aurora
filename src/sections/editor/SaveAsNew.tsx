import { useMemo, useState } from 'react'
import { categoriesOf } from '../../data/catalog'
import type { Prescription } from '../../data/types'
import { newId } from '../../domain/edits'
import { newDraft } from '../../domain/prescriptionDraft'
import { saveItem, useContent } from '../../lib/editsStore'
import { PrescriptionForm } from './PrescriptionForm'

type Props = { title: string; category: string; cid?: string; text: string; onDone: (saved: Prescription | null) => void }

export function SaveAsNew({ title, category, cid, text, onDone }: Props) {
  const minhas = useContent().minhas
  const categories = useMemo(() => categoriesOf(minhas), [minhas])
  const [initial] = useState(() => ({ ...newDraft(newId(), 'text', category), title, cid: cid ?? '', text }))

  return (
    <PrescriptionForm
      collection="minhas"
      initial={initial}
      current={null}
      categories={categories}
      heading="Nova receita em Minhas"
      note="Ela fica guardada para os próximos atendimentos: tire do texto tudo o que for deste paciente."
      onSave={(value) => saveItem('minhas', value)}
      onDone={onDone}
    />
  )
}
