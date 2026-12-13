import { useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { smallButton } from '../../components/buttonStyles'
import { forgetSaved, type SavedKind, type SaveResult, saveForLater, savedItems } from '../../lib/savedItems'

const MESSAGE: Readonly<Record<SaveResult, string>> = {
  salvo: 'Salvo neste aparelho: aparece em Meus salvos.',
  vazio: 'Escreva o item antes de salvar.',
  longo: 'Item longo demais para salvar: use até 300 caracteres.',
  repetido: 'Este item já está salvo.',
  cheio: 'Limite de 50 salvos nesta lista: remova um para salvar outro.',
  falhou: 'Não deu para guardar neste aparelho.',
}

type Notice = { text: string; undo?: string; count: number }

export function useSaving(kind: SavedKind | undefined) {
  const saved = savedItems.use()
  const [notice, setNotice] = useState<Notice | null>(null)
  const hintId = useId()
  if (!kind) return null
  const show = (text: string, undo?: string) => setNotice((n) => ({ text, undo, count: (n?.count ?? 0) + 1 }))
  return {
    items: saved[kind],
    notice,
    hintId,
    save: (text: string) => show(MESSAGE[saveForLater(kind, text)]),
    forget: (text: string) => (forgetSaved(kind, text) ? show(`“${text}” saiu dos salvos.`, text) : show(MESSAGE.falhou)),
    restore: (text: string) => {
      const result = saveForLater(kind, text)
      show(result === 'salvo' ? `“${text}” voltou aos salvos.` : MESSAGE[result])
    },
  }
}

type Saving = NonNullable<ReturnType<typeof useSaving>>

export function SavedShortcuts({ saving, onInsert }: { saving: Saving; onInsert: (text: string) => void }) {
  const listRef = useRef<HTMLUListElement>(null)
  const noticeRef = useRef<HTMLParagraphElement>(null)

  function forget(text: string) {
    flushSync(() => saving.forget(text))
    noticeRef.current?.focus()
  }

  function undo(text: string) {
    flushSync(() => saving.restore(text))
    ;(listRef.current?.querySelector<HTMLButtonElement>(`[data-saved="${CSS.escape(text)}"]`) ?? noticeRef.current)?.focus()
  }

  return (
    <div className="border-t border-filete pt-3">
      <p className="text-sm font-semibold">Meus salvos</p>
      <p id={saving.hintId} className="text-sm text-tinta-2">“Salvar” guarda o item neste aparelho para as próximas prescrições. Não salve nada do paciente.</p>
      {saving.items.length > 0 && (
        <ul ref={listRef} className="mt-2 flex flex-wrap gap-2">
          {saving.items.map((text) => (
            <li key={text} className="flex max-w-full">
              <button type="button" data-saved={text} onClick={() => onInsert(text)} className={`${smallButton} min-w-0 rounded-r-none py-2 text-left break-words`}>
                + {text}
              </button>
              <button type="button" aria-label={`Remover “${text}” dos salvos`} onClick={() => forget(text)} className={`${smallButton} -ml-px flex-none rounded-l-none`}>
                Remover
              </button>
            </li>
          ))}
        </ul>
      )}
      <div role="status" className="empty:hidden">
        {saving.notice && (
          <p key={saving.notice.count} ref={noticeRef} tabIndex={-1} className="mt-2 flex flex-wrap items-center gap-3 text-sm">
            <span>{saving.notice.text}</span>
            {saving.notice.undo !== undefined && (
              <button type="button" onClick={() => undo(saving.notice?.undo ?? '')} className={smallButton}>
                Desfazer
              </button>
            )}
          </p>
        )}
      </div>
    </div>
  )
}
