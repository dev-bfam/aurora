import type { CertificateText } from '../../domain/certificate'
import { formatDate } from '../../domain/certificate'
import type { Profile } from '../../lib/profile'
import { SheetFooter } from './SheetFooter'

const AFTER_BLANK_LINE = 'mt-[4em] mb-[1em]'

export function CertificateSheet({ text, profile }: { text: CertificateText; profile: Profile }) {
  const today = formatDate(new Date())
  return (
    <article className="p-[40px] font-['Times_New_Roman',Times,serif]">
      {profile.header && (
        <h2 className="mt-[0.83em] mb-[2px] text-center text-[14pt] font-bold tracking-[1px]">{profile.header}</h2>
      )}
      <h3 className="mt-[1em] mb-[8px] text-center text-[13pt] font-bold">ATESTADO MÉDICO</h3>
      <div className="my-[20px] text-[11pt] leading-[2]">
        <p className="my-[1em]">Atesto para os devidos fins que o(a) paciente:</p>
        <p className="my-[1em]">
          <strong>Nome:</strong> {text.name}
          {text.cpf && (
            <>
              {'\u2003'}
              <strong>CPF:</strong> {text.cpf}
            </>
          )}
        </p>
        <p className={AFTER_BLANK_LINE}>
          {text.body[0]}
          <strong>{text.body[1]}</strong>
          {text.body[2]}
        </p>
        {text.cid && (
          <p className={AFTER_BLANK_LINE}>
            <strong>CID-10:</strong> {text.cid}
          </p>
        )}
        {text.note && (
          <p className={AFTER_BLANK_LINE}>
            <strong>Obs:</strong> {text.note}
          </p>
        )}
      </div>
      <SheetFooter profile={profile} today={today} className="mt-[40px] text-[10pt]" signatureClassName="w-1/2 text-[9pt]" />
    </article>
  )
}
