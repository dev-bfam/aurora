import { useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { primaryButton, secondaryButton } from '../../components/buttonStyles'
import { Field, inputClass } from '../../components/Field'
import { formatMoment } from '../../domain/edits'
import { type ConnectProblem, connect, disconnect, dismissArrivals, type SyncStatus, syncNow, syncState, useSyncStatus } from '../../lib/sync'

const PROBLEM: Readonly<Record<ConnectProblem, string>> = {
  classica: 'Esta é uma chave clássica, que alcança todos os repositórios da conta. Use uma chave fine-grained só para o aurora-dados.',
  formato: 'Isto não parece uma chave fine-grained do GitHub, que começa com github_pat_. Confira se colou inteira.',
  'aparelho-nome': 'Dê um nome a este aparelho, com até 40 letras ou números. Por exemplo: celular.',
  chave: 'O GitHub recusou a chave: ela venceu, foi cancelada ou não foi colada inteira.',
  'sem-acesso': 'A chave não alcança o repositório aurora-dados, ou só pode ler. Ela precisa de "Contents" com leitura e escrita.',
  publico: 'O repositório aurora-dados está público, e os dados ficariam abertos a qualquer um. Torne-o privado antes de ligar.',
  rede: 'Sem internet agora. O que mudar aqui vai quando a conexão voltar.',
  servidor: 'O GitHub não respondeu direito. O app tenta de novo na próxima mudança, ou toque em "Sincronizar agora" daqui a pouco.',
  estragado: 'O arquivo de dados no GitHub não se lê. Nada foi gravado por cima: peça para conferirem o aurora-dados.',
  grande: 'Os dados passaram do limite da sincronização (2 MB), e nada foi enviado. Avise quem cuida do app.',
  conflito: 'Outro aparelho gravou ao mesmo tempo, várias vezes seguidas. O app tenta de novo na próxima mudança, ou toque em "Sincronizar agora".',
  aparelho: 'Não deu para ler ou guardar os dados neste aparelho. Feche e abra o app; se continuar, avise quem cuida do app.',
}

const WHILE_CONNECTING: Partial<Record<ConnectProblem, string>> = {
  rede: 'Sem internet agora: ligue a sincronização quando a conexão voltar.',
  servidor: 'O GitHub não respondeu direito. Tente de novo daqui a pouco.',
}

function statusText({ phase, problem }: SyncStatus, device: string, at: string | null): string {
  const last = at ? `Última sincronização em ${formatMoment(at)}.` : 'Ainda não sincronizou.'
  if (phase === 'sincronizando') return 'Sincronizando…'
  if (phase === 'erro' && problem) return `${PROBLEM[problem]} ${at ? last : ''}`.trim()
  return `Ligada neste aparelho (“${device}”). ${last}`
}

export function SyncPanel() {
  const status = useSyncStatus()
  const { device: deviceName, at, arrived } = syncState.use()
  const [key, setKey] = useState('')
  const [device, setDevice] = useState('')
  const [problem, setProblem] = useState<ConnectProblem | null>(null)
  const [working, setWorking] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const keyId = useId()
  const deviceId = useId()
  const statusRef = useRef<HTMLParagraphElement>(null)
  const problemRef = useRef<HTMLParagraphElement>(null)
  const keyRef = useRef<HTMLInputElement>(null)
  const offRef = useRef<HTMLButtonElement>(null)
  const confirmRef = useRef<HTMLParagraphElement>(null)

  async function turnOn() {
    if (working) return
    setWorking(true)
    const result = await connect(key, device)
    flushSync(() => {
      setWorking(false)
      setProblem(result)
      if (!result) setKey('')
    })
    ;(result ? problemRef : statusRef).current?.focus()
  }

  function turnOff() {
    flushSync(() => {
      setConfirming(false)
      disconnect()
    })
    ;(keyRef.current ?? statusRef.current)?.focus()
  }

  function dismiss() {
    flushSync(() => setProblem(dismissArrivals() ? null : 'aparelho'))
    statusRef.current?.focus()
  }

  return (
    <section aria-labelledby="sincronia-titulo" className="mt-10">
      <h2 id="sincronia-titulo" className="text-xl font-semibold">
        Sincronização
      </h2>
      {status.phase === 'desligada' ? (
        <div className="mt-3 grid max-w-md gap-4">
          <p className="text-tinta-2">
            Ligada, o que muda neste aparelho chega aos outros pelo GitHub: receitas, modelos, favoritas, itens salvos, ordem e perfil. A chave fica guardada
            neste aparelho.
          </p>
          <Field id={keyId} label="Chave de sincronização">
            <input
              ref={keyRef}
              id={keyId}
              value={key}
              onChange={(e) => setKey(e.target.value)}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              className={inputClass}
            />
          </Field>
          <Field id={deviceId} label="Nome deste aparelho">
            <input id={deviceId} value={device} onChange={(e) => setDevice(e.target.value)} placeholder="celular" maxLength={40} className={inputClass} />
          </Field>
          <div>
            <button type="button" aria-disabled={working} onClick={() => void turnOn()} className={primaryButton}>
              {working ? 'Ligando…' : 'Ligar sincronização'}
            </button>
          </div>
          <div role="alert" className="empty:hidden">
            {problem && (
              <p ref={problemRef} tabIndex={-1} className="font-semibold text-alerta">
                {WHILE_CONNECTING[problem] ?? PROBLEM[problem]}
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-3 grid gap-4">
          <div role="status">
            <p ref={statusRef} tabIndex={-1} className={status.phase === 'erro' && status.problem !== 'rede' ? 'font-semibold text-alerta' : undefined}>
              {statusText(status, deviceName, at)}
            </p>
            {problem && <p className="mt-2 font-semibold text-alerta">{PROBLEM[problem]}</p>}
          </div>
          {arrived.length > 0 && (
            <div className="grid gap-2">
              <p>Chegou de outro aparelho:</p>
              <ul className="grid list-disc gap-1 pl-5">
                {arrived.map((a) => (
                  <li key={a.key} className={a.kind === 'dose' ? 'font-semibold text-alerta' : undefined}>
                    {a.text}
                  </li>
                ))}
              </ul>
              <div>
                <button type="button" onClick={dismiss} className={secondaryButton}>
                  Entendi
                </button>
              </div>
            </div>
          )}
          {confirming ? (
            <div className="grid gap-3">
              <p ref={confirmRef} tabIndex={-1}>
                Desligar neste aparelho? O que já está aqui fica; para ligar de novo, precisa de uma chave.
              </p>
              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={turnOff} className={primaryButton}>
                  Desligar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    flushSync(() => setConfirming(false))
                    offRef.current?.focus()
                  }}
                  className={secondaryButton}
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              <button type="button" aria-disabled={status.phase === 'sincronizando'} onClick={() => status.phase !== 'sincronizando' && void syncNow()} className={secondaryButton}>
                Sincronizar agora
              </button>
              <button
                ref={offRef}
                type="button"
                onClick={() => {
                  flushSync(() => setConfirming(true))
                  confirmRef.current?.focus()
                }}
                className={secondaryButton}
              >
                Desligar neste aparelho
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
