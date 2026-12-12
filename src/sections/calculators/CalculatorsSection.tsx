import { useState } from 'react'
import { BackLink } from '../../components/BackLink'
import { type Answer, findScore, initialAnswers } from '../../domain/scores'
import { useListScroll } from '../../lib/useListScroll'
import { CalculatorList, type Tab } from './CalculatorList'
import { CalculatorView } from './CalculatorView'
import { findCalculator, initialValues, type Values } from './catalog'
import { ScoreView } from './ScoreView'

export function CalculatorsSection({ id }: { id?: string }) {
  const [tab, setTab] = useState<Tab>('calculadoras')
  const [values, setValues] = useState<Readonly<Record<string, Values>>>({})
  const [answers, setAnswers] = useState<Readonly<Record<string, Answer[]>>>({})
  const rememberScroll = useListScroll(id)

  if (!id) return <CalculatorList tab={tab} onTab={setTab} onOpen={rememberScroll} />

  const calculator = findCalculator(id)
  if (calculator) {
    return (
      <CalculatorView
        key={calculator.id}
        calculator={calculator}
        values={values[calculator.id] ?? initialValues(calculator)}
        onChange={(next) => setValues((current) => ({ ...current, [calculator.id]: next }))}
      />
    )
  }
  const score = findScore(id)
  if (score) {
    return (
      <ScoreView
        key={score.id}
        score={score}
        answers={answers[score.id] ?? initialAnswers(score)}
        onChange={(next) => setAnswers((current) => ({ ...current, [score.id]: next }))}
      />
    )
  }
  return (
    <>
      <BackLink href="#/calculos" label="Cálculos" />
      <h1 className="mt-2 text-2xl leading-tight font-semibold">Cálculo não encontrado</h1>
      <p className="mt-2 text-tinta-2">O endereço aponta para um cálculo que não existe. Volte para a lista.</p>
    </>
  )
}
