type Option<T extends string> = { id: T; label: string }

export function Segmented<T extends string>(props: {
  label: string
  options: readonly Option<T>[]
  value: T
  onChange: (value: T) => void
}) {
  return (
    <div role="group" aria-label={props.label} className="flex rounded-sm border border-tinta-2">
      {props.options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={option.id === props.value}
          onClick={() => props.onChange(option.id)}
          className="min-h-11 flex-1 text-tinta-2 transition-colors duration-100 hover:text-tinta aria-pressed:bg-filete aria-pressed:font-semibold aria-pressed:text-tinta aria-pressed:shadow-[inset_0_-3px_0_var(--acento)]"
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
