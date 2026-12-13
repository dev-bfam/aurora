import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { secondaryButton } from '../../components/buttonStyles'
import type { Prescription } from '../../data/types'
import { type ContentCollection, newId } from '../../domain/edits'
import { type Draft, newDraft } from '../../domain/prescriptionDraft'
import { saveItem } from '../../lib/editsStore'
import { PrescriptionForm } from './PrescriptionForm'

type Props = {
  collection: ContentCollection
  label: string
  heading: string
  kind: Prescription['kind']
  defaultCategory: string
  categories: readonly string[]
  model?: boolean
  named?: boolean
  onCreated: (item: Prescription) => void
}

export function NewItem({ collection, label, heading, kind, defaultCategory, categories, model, named, onCreated }: Props) {
  const [draft, setDraft] = useState<Draft | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  function done(saved: Prescription | null) {
    flushSync(() => setDraft(null))
    if (saved) onCreated(saved)
    else buttonRef.current?.focus()
  }

  if (draft) {
    return (
      <div className="mt-2 basis-full border-t border-filete pt-4">
        <PrescriptionForm
          collection={collection}
          initial={draft}
          current={null}
          categories={categories}
          heading={heading}
          model={model}
          onSave={(value) => saveItem(collection, value)}
          onDone={done}
        />
      </div>
    )
  }

  return (
    <button ref={buttonRef} type="button" aria-label={named ? heading : undefined} onClick={() => setDraft(newDraft(newId(), kind, defaultCategory))} className={secondaryButton}>
      {label}
    </button>
  )
}
