import { useState } from 'react'
import { Choices } from '../../components/Choices'
import { Field, inputClass } from '../../components/Field'
import { type Profile, profileStore, saveProfile } from '../../lib/profile'
import { loadTheme, saveTheme, type Theme } from '../../lib/theme'
import { EditsPanel } from './EditsPanel'
import { OrderPanel } from './OrderPanel'
import { SyncPanel } from './SyncPanel'

const PROFILE_FIELDS: readonly { key: keyof Profile; label: string }[] = [
  { key: 'name', label: 'Nome' },
  { key: 'crm', label: 'CRM' },
  { key: 'city', label: 'Cidade do receituário' },
  { key: 'header', label: 'Cabeçalho (instituição)' },
]

export function MoreSection() {
  const stored = profileStore.use()
  const [unsaved, setUnsaved] = useState<Profile | null>(null)
  const profile = unsaved ?? stored
  const [theme, setTheme] = useState(loadTheme)

  function change(patch: Partial<Profile>) {
    const next = { ...profile, ...patch }
    setUnsaved(saveProfile(next) ? null : next)
  }

  return (
    <>
      <h1 className="text-2xl leading-tight font-semibold">Mais</h1>
      <section aria-labelledby="perfil-titulo" className="mt-8">
        <h2 id="perfil-titulo" className="text-xl font-semibold">
          Perfil do médico
        </h2>
        <p className="mt-1 mb-4 text-tinta-2">Aparece no que for impresso. Fica neste aparelho e, com a sincronização ligada, vai para os outros.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {PROFILE_FIELDS.map(({ key, label }) => (
            <Field key={key} id={`perfil-${key}`} label={label}>
              <input
                id={`perfil-${key}`}
                type="text"
                maxLength={160}
                value={profile[key]}
                onChange={(e) => change({ [key]: e.target.value })}
                className={inputClass}
              />
            </Field>
          ))}
        </div>
      </section>
      <section aria-labelledby="tema-titulo" className="mt-10">
        <h2 id="tema-titulo" className="mb-4 text-xl font-semibold">
          Tema
        </h2>
        <Choices
          label="Tema da tela"
          hideLabel
          options={[
            { id: 'escuro', label: 'Escuro' },
            { id: 'claro', label: 'Claro' },
          ]}
          isPressed={(id) => id === theme}
          onPress={(id) => {
            const next: Theme = id === 'claro' ? 'claro' : 'escuro'
            setTheme(next)
            saveTheme(next)
          }}
        />
      </section>
      <SyncPanel />
      <OrderPanel />
      <EditsPanel profile={profile} onProfileImported={change} />
    </>
  )
}
