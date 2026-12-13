import { useMemo } from 'react'
import { CONDUCT_CATEGORY } from '../../data/catalog'
import { EXAM_CATEGORY } from '../../data/content'
import { type Exam, normalExam } from '../../domain/physicalExam'
import { useContent } from '../../lib/editsStore'
import { byId, useOrdered } from '../../lib/order'
import { type BrowserState, EMPTY_BROWSER, PrescriptionBrowser } from '../prescriptions/PrescriptionBrowser'
import { ExamBuilder } from './ExamBuilder'
import { ModelSection } from './ModelSection'

export type ShiftState = { exam: Exam; examOpen: string; conduct: string; browser: BrowserState }

export function initialShift(): ShiftState {
  return { exam: normalExam(), examOpen: '', conduct: '', browser: EMPTY_BROWSER }
}

const SURGERY = { id: 'cirurgia', label: 'Cirurgia' }

type Props = { state: ShiftState; onChange: (patch: Partial<ShiftState>) => void }

export function ShiftSection({ state, onChange }: Props) {
  const content = useContent()
  const { conducts, prescriptions } = useMemo(
    () => ({
      conducts: content.minhas.filter((p) => p.category === CONDUCT_CATEGORY),
      prescriptions: content.minhas.filter((p) => p.category !== CONDUCT_CATEGORY),
    }),
    [content.minhas],
  )
  const exams = useOrdered('modelos:exames', content.exames, byId)
  const orderedConducts = useOrdered('modelos:condutas', conducts, byId)

  return (
    <>
      <h1 className="text-2xl leading-tight font-semibold">Plantão</h1>

      <div className="xl:grid xl:grid-cols-2 xl:items-start xl:gap-x-12">
        <ModelSection
          id="exame"
          title="Exame físico"
          collection="exames"
          category={EXAM_CATEGORY}
          models={exams}
          extra={SURGERY}
          selected={state.examOpen}
          onSelect={(examOpen) => onChange({ examOpen })}
          copyLabel="Copiar exame físico"
          className="mt-6"
        >
          {state.examOpen === SURGERY.id && <ExamBuilder exam={state.exam} onChange={(exam) => onChange({ exam })} />}
        </ModelSection>

        <ModelSection
          id="conduta"
          title="Conduta"
          collection="minhas"
          category={CONDUCT_CATEGORY}
          models={orderedConducts}
          selected={state.conduct}
          onSelect={(conduct) => onChange({ conduct })}
          copyLabel="Copiar conduta"
          className="mt-10 xl:mt-6"
        />
      </div>

      <section aria-labelledby="receitas-titulo" className="mt-10">
        <h2 id="receitas-titulo" className="mb-3 text-xl font-semibold">
          Receitas
        </h2>
        <PrescriptionBrowser
          collection="minhas"
          list={prescriptions}
          state={state.browser}
          onChange={(patch) => onChange({ browser: { ...state.browser, ...patch } })}
          level={3}
        />
      </section>
    </>
  )
}
