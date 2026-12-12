import type { Dose, Line, Result, Tone } from '../../domain/calculators/result'

const TONE: Record<Tone, string> = { cuidado: 'text-cuidado', alerta: 'text-alerta' }
const toneClass = (tone?: Tone) => (tone ? TONE[tone] : '')

export function ResultView({ result }: { result: Result }) {
  if (result.kind === 'message') return <p className="text-tinta-2">{result.text}</p>

  return (
    <>
      {result.figures?.map((f) => (
        <p key={f.value + f.label} className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-[32px] leading-tight font-semibold tabular-nums">{f.value}</span>
          {f.label && <span className="text-tinta-2">{f.label}</span>}
        </p>
      ))}
      {result.verdict && <p className={`mt-1 text-lg font-semibold ${toneClass(result.verdict.tone)}`}>{result.verdict.text}</p>}
      {result.lines && <Lines lines={result.lines} />}
      {result.blocks?.map((block) => (
        <section key={block.title} className="mt-6 first:mt-0">
          <h3 className="font-semibold">{block.title}</h3>
          {block.lines && <Lines lines={block.lines} />}
          <ul className="mt-2">
            {block.doses.map((dose) => (
              <DoseRow key={dose.name} dose={dose} />
            ))}
          </ul>
        </section>
      ))}
      {result.note && <p className="mt-4 text-sm text-tinta-2">{result.note}</p>}
    </>
  )
}

function Lines({ lines }: { lines: readonly Line[] }) {
  return (
    <ul className="mt-2 grid gap-1">
      {lines.map((line) => (
        <li key={line.text} className={toneClass(line.tone) + (line.tone ? ' font-semibold' : '')}>
          {line.text}
        </li>
      ))}
    </ul>
  )
}

function DoseRow({ dose }: { dose: Dose }) {
  return (
    <li className="border-t border-filete py-3 last:border-b">
      <p className="flex flex-wrap items-baseline justify-between gap-x-4">
        <span className="font-semibold">{dose.name}</span>
        <span className="text-xl font-semibold tabular-nums">{dose.amount}</span>
      </p>
      <p className="mt-0.5 text-sm text-tinta-2">{dose.detail}</p>
      {dose.caution && <p className="mt-0.5 text-sm font-semibold text-cuidado">{dose.caution}</p>}
    </li>
  )
}
