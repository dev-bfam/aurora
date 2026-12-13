import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { secondaryButton } from '../../components/buttonStyles'
import { LIST_NAME, originalOf } from '../../data/content'
import { type ItemLog, type ItemStatus, summarize } from '../../domain/edits'
import { BACKUP_MAX_BYTES, backupFile, readBackup } from '../../lib/backup'
import { needsHomeScreenInstall } from '../../lib/device'
import { applyBackup } from '../../lib/applyBackup'
import { undoLast, useEditsState } from '../../lib/editsStore'
import { favoritesStore } from '../../lib/favorites'
import type { Profile } from '../../lib/profile'
import { orderStore } from '../../lib/order'
import { savedItems } from '../../lib/savedItems'

type Props = { profile: Profile; onProfileImported: (profile: Profile) => void }
type Message = { text: string; failed: boolean }

const NOT_A_BACKUP = 'Este arquivo não é uma cópia do Aurora, ou está estragado. Nada foi mudado.'
const FAILED = 'Não deu para guardar neste aparelho. Nada foi mudado.'


function plural(n: number, one: string, many: string): string {
  return n === 0 ? `nenhum ${one}` : `${n} ${n === 1 ? one : many}`
}

function titleOf(log: ItemLog): string {
  const last = [...log.changes].reverse().find((c) => c.action === 'set')
  return last?.action === 'set' ? last.value.title : (originalOf(log.collection, log.id)?.title ?? log.id)
}

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function EditsPanel({ profile, onProfileImported }: Props) {
  const { edits, unreadable } = useEditsState()
  const [message, setMessage] = useState<Message | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const deletedRef = useRef<HTMLUListElement>(null)
  const items = summarize(edits, (log) => originalOf(log.collection, log.id) !== null)
  const count = (status: ItemStatus) => items.filter((i) => i.status === status).length
  const deleted = items.filter((i) => i.status === 'apagada')

  function exportCopy() {
    const file = backupFile({ edits, profile, favorites: favoritesStore.read(), saved: savedItems.read(), order: orderStore.read() }, new Date())
    download(file.name, file.text)
    setMessage({ text: `Cópia exportada: ${file.name}.`, failed: false })
  }

  function restore(log: ItemLog, index: number) {
    const title = titleOf(log)
    const ok = undoLast(log.collection, log.id)
    flushSync(() => setMessage(ok ? { text: `“${title}” está de volta.`, failed: false } : { text: FAILED, failed: true }))
    const buttons = deletedRef.current?.querySelectorAll('button') ?? []
    ;(buttons[Math.min(index, buttons.length - 1)] ?? headingRef.current)?.focus()
  }

  async function readFile(file: File): Promise<string | null> {
    if (file.size > BACKUP_MAX_BYTES) return null
    try {
      return await file.text()
    } catch (error) {
      console.error('Não foi possível ler o arquivo escolhido.', error)
      return null
    }
  }

  async function importCopy(file: File) {
    const text = await readFile(file)
    const data = text === null ? null : readBackup(text)
    if (!data) return setMessage({ text: NOT_A_BACKUP, failed: true })
    const result = applyBackup(data)
    if (!result.edits) return setMessage({ text: FAILED, failed: true })
    if (!Object.values(profile).some(Boolean) && Object.values(data.profile).some(Boolean)) onProfileImported(data.profile)
    const n = data.edits.items.length
    const imported = `Cópia importada: ${n} ${n === 1 ? 'item juntado' : 'itens juntados'} às edições deste aparelho.`
    const missed = result.missed.length ? ` Não deu para guardar ${result.missed.join(', ').replace(/, ([^,]*)$/, ' e $1')}.` : ''
    setMessage({ text: imported + missed, failed: missed !== '' })
  }

  return (
    <section aria-labelledby="edicoes-titulo" className="mt-10">
      <h2 ref={headingRef} id="edicoes-titulo" tabIndex={-1} className="text-xl font-semibold">
        Suas edições
      </h2>
      {unreadable && (
        <p role="alert" className="mt-3 font-semibold text-alerta">
          Não deu para ler as edições guardadas neste aparelho. Para não perder nada, o app não grava alterações novas por enquanto. Feche e abra o app; se o aviso continuar, peça ajuda a quem cuida dele.
        </p>
      )}
      <p className="mt-3">
        {items.length
          ? `Neste aparelho, entre receitas e modelos: ${plural(count('alterada'), 'alterado', 'alterados')}, ${plural(count('nova'), 'novo', 'novos')} e ${plural(count('apagada'), 'apagado', 'apagados')}.`
          : 'Nenhuma receita ou modelo alterado neste aparelho ainda.'}
      </p>
      {deleted.length > 0 && (
        <>
          <h3 className="mt-4 font-semibold">Apagados</h3>
          <ul ref={deletedRef} className="mt-2">
            {deleted.map(({ log }, i) => (
              <li key={`${log.collection}:${log.id}`} className="flex flex-wrap items-center justify-between gap-3 border-t border-filete py-2 last:border-b">
                <span>
                  {titleOf(log)} <span className="text-tinta-2">({LIST_NAME[log.collection]})</span>
                </span>
                <button type="button" aria-label={`Restaurar ${titleOf(log)}`} onClick={() => restore(log, i)} className={secondaryButton}>
                  Restaurar
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="mt-4 text-tinta-2">
        As edições ficam só neste aparelho. Exporte uma cópia para guardar ou para levar a outro aparelho. Ao importar, a cópia se
        junta às edições daqui, e vale a alteração mais recente de cada receita.
      </p>
      {needsHomeScreenInstall() && (
        <p className="mt-3 font-semibold text-cuidado">
          No iPhone, instale o Aurora na tela de início (Compartilhar, depois Adicionar à Tela de Início) antes de alterar receitas: fora dela, o Safari apaga as edições se o app ficar 7 dias sem ser aberto. O app instalado não vê o que foi alterado no Safari: se já alterou, exporte a cópia aqui e importe no app instalado.
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={exportCopy} className={secondaryButton}>
          Exportar cópia
        </button>
        <button type="button" onClick={() => fileRef.current?.click()} className={secondaryButton}>
          Importar cópia
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (file) void importCopy(file)
          }}
        />
      </div>
      <div role="status" className="mt-3 empty:hidden">
        {message && <p className={message.failed ? 'font-semibold text-alerta' : ''}>{message.text}</p>}
      </div>
    </section>
  )
}
