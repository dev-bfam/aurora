import { formatDate } from '../../domain/certificate'
import type { Patient } from '../../domain/admission'
import type { Profile } from '../../lib/profile'
import { SheetFooter } from './SheetFooter'

const BLANK_NAME = '___________________________________'
const BLANK_ROWS = 8
const cell = 'border border-black px-[8px] py-[5px] align-top text-[10.5pt]'

type Props = { patient: Patient; lines: readonly string[]; profile: Profile; now: Date }

export function AdmissionSheet({ patient, lines, profile, now }: Props) {
  const today = formatDate(now)
  const time = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  const rows = [...lines, ...Array<string>(BLANK_ROWS).fill('')]
  return (
    <article className="px-[1.4cm] py-[1cm] font-[Arial,sans-serif] text-[11pt]">
      <style>{'@page { size: A4 landscape }'}</style>
      {profile.header && (
        <div className="mb-[6px] border-b-2 border-black pb-[6px] text-center text-[12pt] font-bold">{profile.header}</div>
      )}
      <div className="mb-[8px] text-center text-[14pt] font-bold tracking-[1px]">PRESCRIÇÃO MÉDICA</div>
      <table className="mb-[6px] w-full border-collapse">
        <tbody>
          <tr>
            <td className={cell}>
              <b>Paciente:</b> {patient.name.trim() || BLANK_NAME}
            </td>
            <td className={cell}>
              <b>DN/Idade:</b> {patient.birth.trim()}
            </td>
            <td className={cell}>
              <b>Peso:</b> {patient.weight.trim()} kg
            </td>
          </tr>
          <tr>
            <td colSpan={2} className={cell}>
              <b>Diagnóstico:</b> {patient.diagnosis.trim()}
            </td>
            <td className={cell}>
              <b>Data:</b> {today} <b>Hora:</b> {time}
            </td>
          </tr>
          <tr>
            <td colSpan={3} className={cell}>
              <b>Alergias / Comorbidades:</b> {patient.allergies.trim() || 'Sem alergias conhecidas'}
            </td>
          </tr>
        </tbody>
      </table>
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className={`${cell} w-[32px] text-center`}>Nº</th>
            <th className={cell}>PRESCRIÇÃO MÉDICA</th>
            <th className={`${cell} w-[80px] text-center`}>HORA</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((line, i) => (
            <tr key={i}>
              <td className={`${cell} text-center font-bold`}>{i + 1}</td>
              <td className={line ? cell : `${cell} h-[32px]`}>{line}</td>
              <td className={cell} />
            </tr>
          ))}
        </tbody>
      </table>
      <SheetFooter profile={profile} today={today} className="mt-[24px]" signatureClassName="w-1/2 text-[9.5pt]" />
    </article>
  )
}
