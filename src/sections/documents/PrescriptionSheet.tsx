import { formatDate } from '../../domain/certificate'
import type { Profile } from '../../lib/profile'
import { SheetFooter } from './SheetFooter'

const BLANK_NAME = '_______________________________________________'

export function PrescriptionSheet({ patient, text, profile }: { patient: string; text: string; profile: Profile }) {
  const today = formatDate(new Date())
  return (
    <article className="px-[calc(2cm+30px)] py-[calc(1.5cm+20px)] font-[Arial,sans-serif]">
      <header className="mb-2 border-b-2 border-black pb-2 text-center">
        {profile.header && <h2 className="mb-0.5 text-[13pt] font-bold">{profile.header}</h2>}
        <h3 className="text-[12pt] font-bold tracking-[1px]">RECEITUÁRIO</h3>
      </header>
      <p className="mt-3.5 mb-2.5 border-b border-[#555] pb-1 text-[11pt]">
        Nome: <strong>{patient.trim() || BLANK_NAME}</strong>
        {'\u2003'}Data: {today}
      </p>
      <div className="my-2.5 min-h-[200px] text-[11pt] leading-[1.7] whitespace-pre-line">{text}</div>
      <SheetFooter profile={profile} today={today} className="mt-[30px] text-[10pt]" signatureClassName="w-[55%] text-[9.5pt]" />
    </article>
  )
}
