import { type CSSProperties, useId } from 'react'

export type Tone = 'acento' | 'ciano' | 'ambar' | 'violeta' | 'verde' | 'rosa'

type ChoiceOption = { id: string; label: string; tone?: Tone; lit?: boolean }

type Props = {
  label: string
  options: readonly ChoiceOption[]
  isPressed: (id: string) => boolean
  onPress: (id: string) => void
  hideLabel?: boolean
  grid?: boolean
  dense?: boolean
}

const baseClass =
  'min-h-11 min-w-11 rounded-sm border px-3 py-2 text-left leading-tight transition-colors duration-100 hover:bg-barra aria-pressed:border-(--tom) aria-pressed:bg-[color-mix(in_oklab,var(--tom)_10%,transparent)] aria-pressed:font-semibold aria-pressed:text-(--tom) aria-pressed:shadow-[inset_0_-3px_0_var(--tom)] aria-pressed:hover:bg-[color-mix(in_oklab,var(--tom)_15%,transparent)] aria-pressed:active:bg-[color-mix(in_oklab,var(--tom)_15%,transparent)]'

const quietClass = 'border-filete text-tinta-2 hover:text-tinta active:bg-filete aria-pressed:hover:text-(--tom)'

const denseClass = 'pointer-fine:min-h-8 pointer-fine:min-w-8 pointer-fine:px-2 pointer-fine:py-1'

const litClass = 'border-(color:--tom)/50 text-(--tom) active:bg-[color-mix(in_oklab,var(--tom)_15%,transparent)]'

export function Choices({ label, options, isPressed, onPress, hideLabel, grid, dense }: Props) {
  const id = useId()
  return (
    <div role="group" aria-labelledby={id}>
      <p id={id} className={hideLabel ? 'sr-only' : 'mb-1.5 text-sm font-semibold'}>
        {label}
      </p>
      <div className={grid ? 'grid grid-cols-3 gap-2' : 'flex flex-wrap gap-2'}>
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={isPressed(o.id)}
            onClick={() => onPress(o.id)}
            style={{ '--tom': `var(--${o.tone ?? 'acento'})` } as CSSProperties}
            className={`${baseClass} ${o.lit ? litClass : quietClass} ${dense ? denseClass : ''}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}
