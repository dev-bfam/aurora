import type { ReactNode } from 'react'
import { smallButton } from '../../components/buttonStyles'
import { textareaClass } from '../../components/Field'
import type { Choice } from '../../domain/admission'
import type { SavedKind } from '../../lib/savedItems'
import { useListFocus } from '../../lib/useListFocus'
import { SavedShortcuts, useSaving } from './SavedShortcuts'

type Props = {
  itemLabel: string
  items: readonly string[]
  onChange: (items: string[]) => void
  quick: readonly Choice[]
  freeLabel: string
  placeholder: string
  action?: ReactNode
  savedKind?: SavedKind
}

export function EditableList({ itemLabel, items, onChange, quick, freeLabel, placeholder, action, savedKind }: Props) {
  const focus = useListFocus<HTMLTextAreaElement>()
  const saving = useSaving(savedKind)

  function add(text: string) {
    onChange([...items, text])
    focus.focusAdded(items.length + 1)
  }

  function remove(index: number) {
    onChange(items.filter((_, j) => j !== index))
    focus.focusAfterRemoving(index, items.length - 1)
  }

  return (
    <div className="grid gap-3">
      {items.length > 0 && (
        <ul className="grid gap-2">
          {items.map((text, i) => (
            <li key={i} className="flex items-start gap-2">
              <textarea
                ref={focus.itemRef(i)}
                rows={2}
                aria-label={`${itemLabel} ${i + 1}`}
                placeholder={placeholder}
                value={text}
                onChange={(e) => onChange(items.map((t, j) => (j === i ? e.target.value : t)))}
                className={textareaClass}
              />
              <div className="flex flex-none flex-col gap-2">
                {saving && (
                  <button type="button" aria-label={`Salvar ${itemLabel.toLowerCase()} ${i + 1} para as próximas`} aria-describedby={saving.hintId} onClick={() => saving.save(text)} className={smallButton}>
                    Salvar
                  </button>
                )}
                <button type="button" aria-label={`Remover ${itemLabel.toLowerCase()} ${i + 1}`} onClick={() => remove(i)} className={smallButton}>
                  Remover
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap gap-2">
        {quick.map((q, i) => (
          <button key={q.value} ref={i === 0 ? focus.fallback : undefined} type="button" onClick={() => add(q.value)} className={smallButton}>
            + {q.label}
          </button>
        ))}
        <button ref={quick.length ? undefined : focus.fallback} type="button" onClick={() => add('')} className={smallButton}>
          + {freeLabel}
        </button>
        {action}
      </div>
      {saving && <SavedShortcuts saving={saving} onInsert={add} />}
    </div>
  )
}
