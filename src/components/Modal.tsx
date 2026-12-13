import { type ReactNode, type RefObject, useEffect, useId, useRef } from 'react'

type Props = {
  title: string
  subtitle?: string
  initialFocus?: RefObject<HTMLElement | null>
  onClose: () => void
  children: ReactNode
}

export function Modal({ title, subtitle, initialFocus, onClose, children }: Props) {
  const id = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || dialog.open) return
    dialog.showModal()
    initialFocus?.current?.focus()
  }, [initialFocus])

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      aria-labelledby={`${id}-titulo`}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(100%-2rem,40rem)] overflow-y-auto rounded-sm border border-filete bg-fundo p-4 text-tinta backdrop:bg-black/60 sm:p-6"
    >
      <h2 id={`${id}-titulo`} className="text-xl font-semibold">
        {title}
      </h2>
      {subtitle && <p className="mt-1 text-tinta-2">{subtitle}</p>}
      <div className="mt-4">{children}</div>
    </dialog>
  )
}
