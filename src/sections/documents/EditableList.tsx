import type { ReactNode } from 'react'
import { textareaClass } from '../../components/Field'
import type { Choice } from '../../domain/admission'
import { useListFocus } from '../../lib/useListFocus'

const smallButton = 'min-h-11 rounded-sm border border-tinta-2 px-3 font-semibold hover:bg-filete'

type Props = {
  itemLabel: string
  items: readonly string[]
  onChange: (items: string[]) => void
  quick: readonly Choice[]
  freeLabel: string
  placeholder: string
  action?: ReactNode
}

export function EditableList({ itemLabel, items, onChange, quick, freeLabel, placeholder, action }: Props) {
  const focus = useListFocus<HTMLTextAreaElement>()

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
              <button
                type="button"
                aria-label={`Remover ${itemLabel.toLowerCase()} ${i + 1}`}
                onClick={() => remove(i)}
                className={`${smallButton} flex-none`}
              >
                Remover
              </button>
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
    </div>
  )
}
