import { type ReactNode, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { secondaryButton } from '../../components/buttonStyles'
import { Choices } from '../../components/Choices'
import { CopyBlock } from '../../components/CopyBlock'
import type { Prescription } from '../../data/types'
import type { ContentCollection } from '../../domain/edits'
import { undoLast } from '../../lib/editsStore'
import { ItemEditor } from '../editor/ItemEditor'
import { NewItem } from '../editor/NewItem'

type Props = {
  id: string
  title: string
  collection: ContentCollection
  category: string
  models: readonly Prescription[]
  extra?: { id: string; label: string }
  selected: string
  onSelect: (id: string) => void
  copyLabel: string
  className: string
  children?: ReactNode
}

export function ModelSection({ id, title, collection, category, models, extra, selected, onSelect, copyLabel, className, children }: Props) {
  const [gone, setGone] = useState<{ item: Prescription; text: string } | null>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const goneRef = useRef<HTMLParagraphElement>(null)
  const model = models.find((m) => m.id === selected)
  const options = [...models.map((m) => ({ id: m.id, label: m.title })), ...(extra ? [extra] : [])]

  function show(item: Prescription) {
    flushSync(() => {
      setGone(null)
      onSelect(item.id)
    })
    sectionRef.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus()
  }

  function announce(item: Prescription, text: string) {
    flushSync(() => {
      onSelect('')
      setGone({ item, text })
    })
    goneRef.current?.focus()
  }

  function undo(item: Prescription) {
    if (undoLast(collection, item.id)) show(item)
    else announce(item, 'Não deu para desfazer neste aparelho.')
  }

  return (
    <section ref={sectionRef} aria-labelledby={`${id}-titulo`} className={className}>
      <h2 id={`${id}-titulo`} className="text-xl font-semibold">
        {title}
      </h2>
      <div className="mt-3">
        <Choices label={`Modelo de ${title.toLowerCase()}`} hideLabel options={options} isPressed={(o) => o === selected} onPress={(o) => onSelect(o === selected ? '' : o)} />
      </div>
      <div className="mt-3">
        <NewItem collection={collection} label="+ Novo modelo" heading={`Novo modelo de ${title.toLowerCase()}`} named kind="text" defaultCategory={category} categories={[category]} model onCreated={show} />
      </div>
      <div role="status" className="empty:hidden">
        {gone && (
          <p ref={goneRef} tabIndex={-1} className="mt-3 flex flex-wrap items-center gap-3">
            <span>{gone.text}</span>
            <button type="button" onClick={() => undo(gone.item)} className={secondaryButton}>
              Desfazer
            </button>
          </p>
        )}
      </div>
      {model?.kind === 'text' && (
        <div className="mt-4">
          <ItemEditor key={model.id} collection={collection} item={model} categories={[category]} model onGone={announce}>
            <CopyBlock text={model.text} label={copyLabel} />
          </ItemEditor>
        </div>
      )}
      {children}
    </section>
  )
}
