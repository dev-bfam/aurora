import { Segmented } from '../../components/Segmented'
import { type Admission, emptyAdmission } from '../../domain/admission'
import { AdmissionForm } from './AdmissionForm'
import { CertificateForm, type CertificateDraft, emptyCertificate } from './CertificateForm'

type Tab = 'atestado' | 'internacao'

export type DocumentsState = { tab: Tab; certificate: CertificateDraft; admission: Admission }

export function initialDocuments(): DocumentsState {
  return { tab: 'atestado', certificate: emptyCertificate(), admission: emptyAdmission() }
}

const TABS: readonly { id: Tab; label: string }[] = [
  { id: 'atestado', label: 'Atestado' },
  { id: 'internacao', label: 'Prescrição hospitalar' },
]

type Props = { state: DocumentsState; onChange: (patch: Partial<DocumentsState>) => void }

export function DocumentsSection({ state, onChange }: Props) {
  return (
    <>
      <h1 className="text-2xl leading-tight font-semibold">Documentos</h1>
      <p className="mt-2 text-tinta-2">Nada do paciente fica guardado: ao fechar o app, o formulário some.</p>
      <div className="mt-6">
        <Segmented label="Documento" options={TABS} value={state.tab} onChange={(tab) => onChange({ tab })} />
      </div>
      {state.tab === 'atestado' ? (
        <section aria-labelledby="atestado-titulo" className="mt-8">
          <h2 id="atestado-titulo" className="mb-4 text-xl font-semibold">
            Atestado médico
          </h2>
          <CertificateForm draft={state.certificate} onChange={(certificate) => onChange({ certificate })} />
        </section>
      ) : (
        <section aria-labelledby="internacao-titulo" className="mt-8">
          <h2 id="internacao-titulo" className="mb-4 text-xl font-semibold">
            Prescrição hospitalar
          </h2>
          <AdmissionForm value={state.admission} onChange={(admission) => onChange({ admission })} />
        </section>
      )}
    </>
  )
}
