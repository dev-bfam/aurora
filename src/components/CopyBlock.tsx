import { CopyButton } from './CopyButton'

export function CopyBlock({ text, label }: { text: string; label: string }) {
  return (
    <>
      <CopyButton text={text} label={label} />
      <pre className="mt-3 font-sans text-base leading-relaxed break-words whitespace-pre-wrap">{text}</pre>
    </>
  )
}
