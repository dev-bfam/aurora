import type { ReactNode } from 'react'
import { secondaryButton } from '../../components/buttonStyles'
import { Choices } from '../../components/Choices'
import { CopyBlock } from '../../components/CopyBlock'
import { Field, inputClass } from '../../components/Field'
import {
  CHOICES,
  type ChoiceKey,
  type Exam,
  examText,
  type Finding,
  markFinding,
  markGrade,
  normalExam,
  QUADRANTS,
  SIGNS,
  type SignKey,
  TOGGLES,
  type ToggleKey,
  VITALS,
  type VitalKey,
} from '../../domain/physicalExam'

type Props = { exam: Exam; onChange: (exam: Exam) => void }

const GRADES = ['+', '++', '+++', '++++']

export function ExamBuilder({ exam, onChange }: Props) {
  const choiceGroup = (key: ChoiceKey) => (
    <Group key={key}>
      <Choices
        label={CHOICES[key].label}
        options={CHOICES[key].options.map(([label], i) => ({ id: String(i), label }))}
        isPressed={(id) => Number(id) === exam.choices[key]}
        onPress={(id) => onChange({ ...exam, choices: { ...exam.choices, [key]: Number(id) } })}
      />
    </Group>
  )

  const toggleGroup = (key: ToggleKey) => {
    const spec = TOGGLES[key]
    const state = exam.toggles[key]
    const set = (next: Finding) => onChange({ ...exam, toggles: { ...exam.toggles, [key]: next } })
    return (
      <Group key={key}>
        <Choices
          label={spec.label}
          options={[
            { id: 'normal', label: spec.normal[0] },
            { id: 'alterado', label: spec.abnormal[0], tone: 'ambar' },
          ]}
          isPressed={(id) => (id === 'normal') === state.normal}
          onPress={(id) => set(markFinding(state, id === 'normal'))}
        />
        {!state.normal && spec.grades > 0 && (
          <div className="mt-2">
            <Choices
              label={`Cruzes: ${spec.abnormal[0]}`}
              hideLabel
              options={GRADES.slice(0, spec.grades).map((label, i) => ({ id: String(i + 1), label, tone: 'ambar' }))}
              isPressed={(id) => Number(id) === state.grade}
              onPress={(id) => set(markGrade(state, Number(id)))}
            />
          </div>
        )}
      </Group>
    )
  }

  const toggleQuadrant = (text: string) =>
    onChange({
      ...exam,
      quadrants: exam.quadrants.includes(text) ? exam.quadrants.filter((q) => q !== text) : [...exam.quadrants, text],
    })
  const toggleSign = (key: SignKey) => onChange({ ...exam, signs: { ...exam.signs, [key]: !exam.signs[key] } })
  const setVital = (key: VitalKey, value: string) => onChange({ ...exam, vitals: { ...exam.vitals, [key]: value } })

  return (
    <div className="mt-4">
      {choiceGroup('geral')}
      {(['coloracao', 'hidratacao', 'ictericia', 'cianose', 'temperatura', 'consciencia'] as const).map(toggleGroup)}
      <Group>
        <p className="mb-1.5 text-sm font-semibold">Sinais vitais (opcional)</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(Object.keys(VITALS) as VitalKey[]).map((key) => (
            <Field key={key} id={`sinal-${key}`} label={VITALS[key].label}>
              <input
                id={`sinal-${key}`}
                type="text"
                inputMode={key === 'pa' ? 'text' : 'decimal'}
                autoComplete="off"
                value={exam.vitals[key]}
                onChange={(e) => setVital(key, e.target.value)}
                className={inputClass}
              />
            </Field>
          ))}
        </div>
      </Group>
      {(['acv', 'ar', 'inspecao', 'rha', 'superficial', 'profunda'] as const).map(choiceGroup)}
      <Group>
        <Choices
          label="Localização da dor"
          grid
          options={QUADRANTS.map(([label, text]) => ({ id: text, label, tone: 'ambar' }))}
          isPressed={(id) => exam.quadrants.includes(id)}
          onPress={toggleQuadrant}
        />
      </Group>
      <Group>
        <Choices
          label="Sinais específicos"
          options={(Object.keys(SIGNS) as SignKey[]).map((key) => ({
            id: key,
            label: `${SIGNS[key][0]} ${exam.signs[key] ? '+' : '−'}`,
            tone: exam.signs[key] ? 'rosa' : 'verde',
            lit: true,
          }))}
          isPressed={(id) => exam.signs[id as SignKey]}
          onPress={(id) => toggleSign(id as SignKey)}
        />
      </Group>
      {(['pupilas', 'glasgow'] as const).map(choiceGroup)}
      {toggleGroup('mmii')}
      <div className="border-t border-filete pt-4">
        <CopyBlock text={examText(exam)} label="Copiar exame físico" />
        <button
          type="button"
          onClick={() => onChange(normalExam())}
          className={`${secondaryButton} mt-4`}
        >
          Limpar
        </button>
      </div>
    </div>
  )
}

function Group({ children }: { children: ReactNode }) {
  return <div className="border-t border-filete py-3">{children}</div>
}
