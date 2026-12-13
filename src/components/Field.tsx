import type { ReactNode } from 'react'

export const inputClass =
  'min-h-11 w-full rounded-sm border border-tinta-2 bg-fundo px-3 text-base text-tinta placeholder:text-tinta-2'

export const textareaClass = `${inputClass} py-2 leading-snug field-sizing-content`

export function Field({ id, label, children, hint }: { id: string; label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">
        {label}
      </label>
      {children}
      {hint}
    </div>
  )
}
