import { Icon } from './Icon'

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} className="-ml-1 inline-flex min-h-11 items-center gap-1 rounded-sm pr-2 text-acento hover:underline">
      <Icon name="voltar" />
      {label}
    </a>
  )
}
