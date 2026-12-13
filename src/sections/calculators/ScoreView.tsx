import { useId, useMemo } from 'react'
import { secondaryButton } from '../../components/buttonStyles'
import { BackLink } from '../../components/BackLink'
import { inputClass } from '../../components/Field'
import { toneClass } from '../../components/tone'
import { plain } from '../../domain/numbers'
import { type Answer, evaluate, initialAnswers, type ScoreDef, type ScoreItem } from '../../domain/scores'

type Props = { score: ScoreDef; answers: readonly Answer[]; onChange: (answers: Answer[]) => void }

export function ScoreView({ score, answers, onChange }: Props) {
  const result = useMemo(() => evaluate(score, answers), [score, answers])
  const set = (index: number, value: Answer) => onChange(answers.map((a, i) => (i === index ? value : a)))

  return (
    <article>
      <BackLink href="#/calculos" label="Cálculos" />
      <h1 className="mt-2 text-2xl leading-tight font-semibold">{score.title}</h1>
      <p className="mt-1 text-tinta-2">{score.description}</p>
      <div className="mt-6">
        {score.items.map((item, i) => (
          <Item key={item.label} item={item} answer={answers[i] ?? null} onChange={(value) => set(i, value)} />
        ))}
      </div>
      <button
        type="button"
        onClick={() => onChange(initialAnswers(score))}
        className={`${secondaryButton} mt-4`}
      >
        Limpar
      </button>
      <section aria-label="Resultado" className="mt-6 border-t border-filete pt-3">
        <div aria-live="polite">
          {result.kind === 'missing' ? (
            <p className="text-tinta-2">{missingText(result.labels)}</p>
          ) : (
            <>
              <p className="text-[32px] leading-tight font-semibold tabular-nums">
                {signed(result.total)} {Math.abs(result.total) >= 1 && Math.abs(result.total) < 2 ? 'ponto' : 'pontos'}
              </p>
              <p className={`font-semibold ${toneClass(result.verdict.tone)}`}>{result.verdict.text}</p>
            </>
          )}
        </div>
      </section>
    </article>
  )
}

function signed(value: number): string {
  return value < 0 ? `−${plain(-value)}` : plain(value)
}

function points(value: number): string {
  return value < 0 ? signed(value) : `+${plain(value)}`
}

function missingText(labels: readonly string[]): string {
  const [first, ...rest] = labels
  return rest.length ? `Falta marcar: ${first} e mais ${rest.length}.` : `Falta marcar: ${first}.`
}

const rowClass = 'flex min-h-11 cursor-pointer items-start gap-3 py-2.5 transition-colors duration-100 hover:bg-barra active:bg-filete'
const boxClass = 'mt-0.5 size-6 flex-none accent-[var(--acento)]'

function Item({ item, answer, onChange }: { item: ScoreItem; answer: Answer; onChange: (value: Answer) => void }) {
  const id = useId()
  if (item.kind === 'check') {
    return (
      <label className={`${rowClass} border-t border-filete`}>
        <input type="checkbox" checked={answer === true} onChange={(e) => onChange(e.target.checked)} className={boxClass} />
        <span className="flex-1">{item.label}</span>
        <span className="text-tinta-2 tabular-nums">{points(item.points)}</span>
      </label>
    )
  }
  if (item.compact) {
    return (
      <div className="flex items-center justify-between gap-4 border-t border-filete py-2">
        <label htmlFor={id}>{item.label}</label>
        <div className="w-20 flex-none">
          <select
            id={id}
            value={typeof answer === 'number' ? answer : ''}
            onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
            required
            className={`${inputClass} tabular-nums`}
          >
            <option value="">—</option>
            {item.options.map((o, i) => (
              <option key={o.label} value={i}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    )
  }
  return (
    <div role="radiogroup" aria-required="true" aria-labelledby={`${id}-titulo`} className="border-t border-filete pt-2.5">
      <p id={`${id}-titulo`} className="font-semibold">
        {item.label}
      </p>
      {item.options.map((o, i) => (
        <label key={o.label} className={rowClass}>
          <input type="radio" name={id} checked={answer === i} onChange={() => onChange(i)} className={boxClass} />
          <span className="flex-1">{o.label}</span>
          <span className="text-tinta-2 tabular-nums">{points(o.points)}</span>
        </label>
      ))}
    </div>
  )
}
