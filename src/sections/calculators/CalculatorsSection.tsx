import { useState } from 'react'
import { BackLink } from '../../components/BackLink'
import { useListScroll } from '../../lib/useListScroll'
import { CalculatorList } from './CalculatorList'
import { CalculatorView } from './CalculatorView'
import { findCalculator, initialValues, type Values } from './catalog'

export function CalculatorsSection({ id }: { id?: string }) {
  const [saved, setSaved] = useState<Readonly<Record<string, Values>>>({})
  const rememberScroll = useListScroll(id)

  if (!id) return <CalculatorList onOpen={rememberScroll} />

  const calculator = findCalculator(id)
  if (!calculator) {
    return (
      <>
        <BackLink href="#/calculos" label="Cálculos" />
        <h1 className="mt-2 text-2xl leading-tight font-semibold">Cálculo não encontrado</h1>
        <p className="mt-2 text-tinta-2">O endereço aponta para um cálculo que não existe. Volte para a lista.</p>
      </>
    )
  }
  return (
    <CalculatorView
      key={calculator.id}
      calculator={calculator}
      values={saved[calculator.id] ?? initialValues(calculator)}
      onChange={(values) => setSaved((current) => ({ ...current, [calculator.id]: values }))}
    />
  )
}
