import { useEffect, useState } from 'react'
import { Icon } from './Icon'

type Status = 'idle' | 'copied' | 'failed'

const VARIANTS = {
  primary: 'bg-acento text-sobre-acento hover:brightness-110',
  secondary: 'border border-tinta-2 text-tinta hover:bg-filete',
}

export function CopyButton(props: { text: string; label: string; variant?: keyof typeof VARIANTS; describedBy?: string }) {
  const { text, label, variant = 'primary', describedBy } = props
  const [status, setStatus] = useState<Status>('idle')

  useEffect(() => setStatus('idle'), [text])

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('copied')
    } catch (error) {
      console.error('Falha ao copiar para a área de transferência', error)
      setStatus('failed')
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={copy}
        aria-describedby={describedBy}
        className={`inline-flex min-h-11 items-center gap-2 rounded-sm px-4 font-semibold transition-[filter,background-color] duration-100 ${VARIANTS[variant]}`}
      >
        <Icon name="copiar" />
        {status === 'copied' ? 'Copiado' : label}
      </button>
      {status === 'failed' && (
        <p role="alert" className="mt-2 text-sm text-alerta">
          Não foi possível copiar. Selecione o texto e copie à mão.
        </p>
      )}
    </div>
  )
}
