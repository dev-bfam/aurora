import { useMemo } from 'react'
import { Choices } from '../../components/Choices'
import { CopyBlock } from '../../components/CopyBlock'
import { CONDUCT_CATEGORY } from '../../data/catalog'
import { type Exam, normalExam } from '../../domain/physicalExam'
import { useContent } from '../../lib/editsStore'
import { type BrowserState, EMPTY_BROWSER, PrescriptionBrowser } from '../prescriptions/PrescriptionBrowser'
import { ExamBuilder } from './ExamBuilder'

export type ShiftState = { exam: Exam; examOpen: string; conduct: string; browser: BrowserState }

export function initialShift(): ShiftState {
  return { exam: normalExam(), examOpen: '', conduct: '', browser: EMPTY_BROWSER }
}

const SURGERY = 'cirurgia'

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
  const examOptions = [...content.exames.map((t) => ({ id: t.id, label: t.title })), { id: SURGERY, label: 'Cirurgia' }]
  const template = content.exames.find((t) => t.id === state.examOpen)
  const conduct = conducts.find((p) => p.id === state.conduct)
  return (
    <>
      <h1 className="text-2xl leading-tight font-semibold">Plantão</h1>

      <section aria-labelledby="exame-titulo" className="mt-6">
        <h2 id="exame-titulo" className="text-xl font-semibold">
          Exame físico
        </h2>
        <div className="mt-3">
          <Choices
            label="Modelo de exame físico"
            hideLabel
            options={examOptions}
            isPressed={(id) => id === state.examOpen}
            onPress={(id) => onChange({ examOpen: id === state.examOpen ? '' : id })}
          />
        </div>
        {template?.kind === 'text' && (
          <div className="mt-4">
            <CopyBlock text={template.text} label="Copiar exame físico" />
          </div>
        )}
        {state.examOpen === SURGERY && <ExamBuilder exam={state.exam} onChange={(exam) => onChange({ exam })} />}
      </section>

      <section aria-labelledby="conduta-titulo" className="mt-10">
        <h2 id="conduta-titulo" className="text-xl font-semibold">
          Conduta
        </h2>
        <div className="mt-3">
          <Choices
            label="Conduta"
            hideLabel
            options={conducts.map((p) => ({ id: p.id, label: p.title }))}
            isPressed={(id) => id === state.conduct}
            onPress={(id) => onChange({ conduct: id === state.conduct ? '' : id })}
          />
        </div>
        {conduct?.kind === 'text' && (
          <div className="mt-4">
            <CopyBlock text={conduct.text} label="Copiar conduta" />
          </div>
        )}
      </section>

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
