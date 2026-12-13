import { type ReactNode, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { secondaryButton } from '../../components/buttonStyles'
import { originalOf } from '../../data/content'
import type { PediatricDose, Prescription } from '../../data/types'
import { unitLabel } from '../../domain/contentRules'
import { emergencyText, homeText } from '../../domain/copyText'
import { type Change, changeLabel, type ContentCollection, findLog, formatMoment, type ItemLog, statusOf } from '../../domain/edits'
import { plain } from '../../domain/numbers'
import { draftFrom } from '../../domain/prescriptionDraft'
import { deleteItem, restoreOriginal, reuseChange, saveItem, undoLast, useEditsState } from '../../lib/editsStore'
import { PrescriptionForm } from './PrescriptionForm'

type Props = {
  collection: ContentCollection
  item: Prescription
  categories: readonly string[]
  model?: boolean
  onGone: (item: Prescription, text: string) => void
  children: ReactNode
}

const FAILED = 'Não deu para guardar neste aparelho.'

export function ItemEditor({ collection, item, categories, model, onGone, children }: Props) {
  const [mode, setMode] = useState<'view' | 'edit' | 'history'>('view')
  const [notice, setNotice] = useState<{ text: string; undo: boolean } | null>(null)
  const editRef = useRef<HTMLButtonElement>(null)
  const { edits } = useEditsState()
  const log = findLog(edits, collection, item.id)
  const hasOriginal = originalOf(collection, item.id) !== null
  const status = statusOf(log, hasOriginal)

  // O botão clicado pode sumir (Desfazer, Voltar ao original), e a receita pode sair da lista
  // mostrada (mudou de categoria): o foco vai para "Alterar" ou, sem a receita, para o aviso da lista.
  function settle(next: { text: string; undo: boolean } | null) {
    flushSync(() => {
      setMode('view')
      setNotice(next)
    })
    if (editRef.current) editRef.current.focus()
    else onGone(item, `“${item.title}” ficou fora da lista mostrada.`)
  }

  function run(action: () => boolean, text: string, undo = true) {
    settle(action() ? { text, undo } : { text: FAILED, undo: false })
  }

  if (mode === 'edit') {
    return (
      <PrescriptionForm
        collection={collection}
        initial={draftFrom(item)}
        current={item}
        categories={categories}
        heading={`Alterar: ${item.title}`}
        model={model}
        onSave={(value) => saveItem(collection, value)}
        onDone={(saved) => settle(saved && { text: 'Alteração salva.', undo: true })}
      />
    )
  }

  return (
    <>
      {children}
      <div className="mt-6 grid gap-3 border-t border-filete pt-4">
        <div className="flex flex-wrap gap-3">
          <button
            ref={editRef}
            type="button"
            onClick={() => {
              setNotice(null)
              setMode('edit')
            }}
            className={secondaryButton}
          >
            Alterar
          </button>
          {log && (
            <button type="button" aria-expanded={mode === 'history'} onClick={() => setMode(mode === 'history' ? 'view' : 'history')} className={secondaryButton}>
              Histórico
            </button>
          )}
          {status === 'alterada' && (
            <button type="button" onClick={() => run(() => restoreOriginal(collection, item.id), 'Voltou ao original.')} className={secondaryButton}>
              Voltar ao original
            </button>
          )}
          <button type="button" onClick={() => (deleteItem(collection, item.id) ? onGone(item, `Você apagou “${item.title}”.`) : setNotice({ text: FAILED, undo: false }))} className={secondaryButton}>
            Apagar
          </button>
        </div>
        <div role="status" className="empty:hidden">
          {notice && (
            <p className="flex flex-wrap items-center gap-3">
              <span className={notice.undo ? '' : 'font-semibold text-alerta'}>{notice.text}</span>
              {notice.undo && (
                <button type="button" onClick={() => run(() => undoLast(collection, item.id), 'Desfeito.', false)} className={secondaryButton}>
                  Desfazer
                </button>
              )}
            </p>
          )}
        </div>
        {mode === 'history' && log && (
          <History log={log} hasOriginal={hasOriginal} onUse={(c) => run(() => reuseChange(collection, item.id, c), 'Versão escolhida em uso.')} />
        )}
      </div>
    </>
  )
}

function amount(value: number, unit: string): string {
  return value ? `${plain(value)} ${unit}` : 'em branco'
}

function doseText(d: PediatricDose): string {
  return [
    `Remédio: ${d.drug}`,
    `mg/kg por dose: ${amount(d.mgPerKg, 'mg/kg')}`,
    `Concentração: ${amount(d.mgPerMl, 'mg/ml')}`,
    `Unidade: ${unitLabel(d.unit)}`,
    `Frequência: ${d.frequency || 'em branco'}`,
    `Dose máxima: ${amount(d.maxMg, 'mg')}`,
    `Observação: ${d.notes || 'em branco'}`,
  ].join('\n')
}

function versionText(p: Prescription): string {
  if (p.kind === 'text') return p.text
  if (p.kind === 'pediatric') return [p.title, ...p.doses.map(doseText)].join('\n\n')
  return [emergencyText(p.emergency), homeText(p.home)].filter(Boolean).join('\n\n')
}

function History({ log, hasOriginal, onUse }: { log: ItemLog; hasOriginal: boolean; onUse: (change: Change) => void }) {
  const last = log.changes.length - 1

  return (
    <section aria-label="Histórico de alterações">
      <ol className="grid">
        {log.changes
          .map((change, i) => ({ change, i }))
          .reverse()
          .map(({ change, i }) => (
            <li key={`${change.at}-${i}`} className="border-t border-filete py-3 last:border-b">
              <p>
                <span className="font-semibold">{changeLabel(log, i, hasOriginal)}</span>{' '}
                <span className="text-tinta-2">em {formatMoment(change.at)}</span>
                {i === last && <span className="text-tinta-2"> (em uso)</span>}
              </p>
              {change.action === 'set' && (
                <details className="mt-2">
                  <summary className="cursor-pointer text-sm font-semibold">Ver esta versão</summary>
                  <pre className="mt-2 font-sans text-sm leading-relaxed break-words whitespace-pre-wrap">{versionText(change.value)}</pre>
                </details>
              )}
              {i !== last && change.action !== 'delete' && (
                <button type="button" onClick={() => onUse(change)} className={`${secondaryButton} mt-2`}>
                  Usar esta versão
                </button>
              )}
            </li>
          ))}
      </ol>
    </section>
  )
}
