import { describe, expect, it } from 'vitest'
import type { Prescription } from '../data/types'
import { applyEdits, changeLabel, type Content, emptyEdits, formatMoment, MAX_CHANGES, mergeEdits, newId, record, revertLast, statusOf } from './edits'

const text = (id: string, body: string): Prescription => ({ id, category: 'Dor', title: `Receita ${id}`, kind: 'text', text: body })
const base: Content = { minhas: [text('a', 'um'), text('b', 'dois')], adulto: [], pediatria: [], exames: [] }
const at = (minute: number) => `2026-12-12T10:${String(minute).padStart(2, '0')}:00.000Z`

describe('edições sobre o conteúdo do app', () => {
  it('altera, apaga e cria sem mexer no original', () => {
    let edits = record(emptyEdits(), 'minhas', 'a', { at: at(1), action: 'set', value: text('a', 'novo') })
    edits = record(edits, 'minhas', 'b', { at: at(2), action: 'delete' })
    edits = record(edits, 'minhas', 'c', { at: at(3), action: 'set', value: text('c', 'criada') })
    expect(applyEdits(base, edits).minhas.map((p) => (p.kind === 'text' ? p.text : ''))).toEqual(['novo', 'criada'])
    expect(base.minhas).toHaveLength(2)
  })

  it('voltar ao original e desfazer são mudanças novas no histórico', () => {
    let edits = record(emptyEdits(), 'minhas', 'a', { at: at(1), action: 'set', value: text('a', 'novo') })
    edits = record(edits, 'minhas', 'a', { at: at(2), action: 'original' })
    expect(applyEdits(base, edits).minhas[0]).toEqual(base.minhas[0])
    expect(edits.items[0]?.changes).toHaveLength(2)
    expect(statusOf(edits.items[0], true)).toBeNull()
  })

  it('diz se o item foi alterado, criado ou apagado', () => {
    const changed = record(emptyEdits(), 'minhas', 'a', { at: at(1), action: 'set', value: text('a', 'x') })
    expect(statusOf(changed.items[0], true)).toBe('alterada')
    expect(statusOf(changed.items[0], false)).toBe('nova')
    const gone = record(changed, 'minhas', 'a', { at: at(2), action: 'delete' })
    expect(statusOf(gone.items[0], true)).toBe('apagada')
  })

  it('guarda só as últimas mudanças de cada item, e o estado atual continua certo', () => {
    let edits = emptyEdits()
    for (let i = 0; i < MAX_CHANGES + 5; i++) edits = record(edits, 'minhas', 'a', { at: at(i), action: 'set', value: text('a', `v${i}`) })
    expect(edits.items[0]?.changes).toHaveLength(MAX_CHANGES)
    const first = applyEdits(base, edits).minhas[0]
    expect(first?.kind === 'text' && first.text).toBe(`v${MAX_CHANGES + 4}`)
  })

  it('recusa guardar a versão de um item no registro de outro', () => {
    expect(() => record(emptyEdits(), 'minhas', 'a', { at: at(1), action: 'set', value: text('b', 'x') })).toThrow()
  })

  it('junta a cópia de outro aparelho sem perder nada, e vale a mudança mais recente', () => {
    const phone = record(emptyEdits(), 'minhas', 'a', { at: at(5), action: 'set', value: text('a', 'celular') })
    let computer = record(emptyEdits(), 'minhas', 'a', { at: at(3), action: 'set', value: text('a', 'computador') })
    computer = record(computer, 'minhas', 'c', { at: at(4), action: 'set', value: text('c', 'nova') })
    const merged = mergeEdits(computer, phone)
    const result = applyEdits(base, merged).minhas
    expect(result.map((p) => (p.kind === 'text' ? p.text : ''))).toEqual(['celular', 'dois', 'nova'])
    expect(merged.items.find((l) => l.id === 'a')?.changes.map((c) => c.at)).toEqual([at(3), at(5)])
    expect(mergeEdits(merged, phone)).toEqual(merged)
  })

  it('cria códigos novos que não repetem e não colidem com os do original', () => {
    const ids = new Set(Array.from({ length: 200 }, newId))
    expect(ids.size).toBe(200)
    for (const id of ids) expect(id).toMatch(/^u[a-z0-9]{8,30}$/)
  })

  it('desfazer leva o item ao estado anterior com uma mudança nova', () => {
    const original = base.minhas[0]!
    let edits = record(emptyEdits(), 'minhas', 'a', { at: at(1), action: 'set', value: text('a', 'v1') })
    edits = record(edits, 'minhas', 'a', { at: at(2), action: 'set', value: text('a', 'v2') })
    expect(revertLast(edits.items[0], original, at(3))).toEqual({ at: at(3), action: 'set', value: text('a', 'v1') })
    const once = record(emptyEdits(), 'minhas', 'a', { at: at(1), action: 'delete' })
    expect(revertLast(once.items[0], original, at(2))).toEqual({ at: at(2), action: 'original' })
    const created = record(emptyEdits(), 'minhas', 'c', { at: at(1), action: 'set', value: text('c', 'x') })
    expect(revertLast(created.items[0], null, at(2))).toEqual({ at: at(2), action: 'delete' })
    expect(revertLast(undefined, original, at(2))).toBeNull()
  })

  it('descreve cada mudança do histórico com data e hora', () => {
    let created = record(emptyEdits(), 'minhas', 'c', { at: at(1), action: 'set', value: text('c', 'x') })
    created = record(created, 'minhas', 'c', { at: at(2), action: 'delete' })
    expect([0, 1].map((i) => changeLabel(created.items[0]!, i, false))).toEqual(['Criada', 'Apagada'])
    let changed = record(emptyEdits(), 'minhas', 'a', { at: at(1), action: 'set', value: text('a', 'x') })
    changed = record(changed, 'minhas', 'a', { at: at(2), action: 'original' })
    expect([0, 1].map((i) => changeLabel(changed.items[0]!, i, true))).toEqual(['Alterada', 'Voltou ao original'])
    expect(formatMoment(at(7))).toMatch(/^\d{2}\/\d{2}\/\d{4} às \d{2}:\d{2}$/)
  })
})

describe('revisão independente: desfazer e histórico', () => {
  it('restaurar depois de apagar duas vezes (cópia de dois aparelhos) volta ao último estado com receita', () => {
    let edits = record(emptyEdits(), 'minhas', 'a', { at: at(1), action: 'set', value: text('a', 'v1') })
    edits = record(edits, 'minhas', 'a', { at: at(2), action: 'delete' })
    edits = record(edits, 'minhas', 'a', { at: at(3), action: 'delete' })
    expect(revertLast(edits.items[0], base.minhas[0]!, at(4))).toEqual({ at: at(4), action: 'set', value: text('a', 'v1') })
    const twice = record(record(emptyEdits(), 'minhas', 'a', { at: at(1), action: 'delete' }), 'minhas', 'a', { at: at(2), action: 'delete' })
    expect(revertLast(twice.items[0], base.minhas[0]!, at(3))).toEqual({ at: at(3), action: 'original' })
  })

  it('não chama de "Criada" a primeira mudança que sobrou depois do limite', () => {
    let edits = emptyEdits()
    for (let i = 0; i < MAX_CHANGES + 2; i++) edits = record(edits, 'minhas', 'c', { at: at(i), action: 'set', value: text('c', `v${i}`) })
    expect(changeLabel(edits.items[0]!, 0, false)).toBe('Alterada')
    const fresh = record(emptyEdits(), 'minhas', 'c', { at: at(1), action: 'set', value: text('c', 'x') })
    expect(changeLabel(fresh.items[0]!, 0, false)).toBe('Criada')
  })
})

describe('revisão da sincronização: relógios diferentes', () => {
  it('mudança nova vale mesmo depois de outra com data no futuro, dos dois lados da junção', () => {
    const future = record(emptyEdits(), 'minhas', 'a', { at: '2099-01-01T00:00:00.000Z', action: 'set', value: text('a', 'adulterada') })
    const fixed = record(future, 'minhas', 'a', { at: at(1), action: 'set', value: text('a', 'corrigida') })
    expect(applyEdits(base, mergeEdits(fixed, future)).minhas[0]).toMatchObject({ text: 'corrigida' })
    expect(applyEdits(base, mergeEdits(future, fixed)).minhas[0]).toMatchObject({ text: 'corrigida' })
  })

  it('duas mudanças no mesmo instante, em aparelhos diferentes: os dois aparelhos ficam iguais', () => {
    const phone = record(emptyEdits(), 'minhas', 'a', { at: at(1), action: 'set', value: text('a', 'celular') })
    const computer = record(emptyEdits(), 'minhas', 'a', { at: at(1), action: 'set', value: text('a', 'computador') })
    expect(mergeEdits(phone, computer)).toEqual(mergeEdits(computer, phone))
  })

  it('registro antigo fora de ordem: a mudança nova fica depois da mais recente, não da última da lista', () => {
    const out = { ...emptyEdits(), items: [{ collection: 'minhas' as const, id: 'a', changes: [{ at: at(9), action: 'delete' as const }, { at: at(2), action: 'original' as const }] }] }
    const fixed = record(out, 'minhas', 'a', { at: at(5), action: 'set', value: text('a', 'nova') })
    expect(applyEdits(base, mergeEdits(emptyEdits(), fixed)).minhas[0]).toMatchObject({ text: 'nova' })
  })

  it('desfazer depois de uma mudança com data no futuro continua valendo ao juntar', () => {
    const future = record(emptyEdits(), 'minhas', 'a', { at: '2099-01-01T00:00:00.000Z', action: 'set', value: text('a', 'adulterada') })
    const undone = record(future, 'minhas', 'a', revertLast(future.items[0], text('a', 'um'), at(1))!)
    expect(applyEdits(base, mergeEdits(undone, future)).minhas[0]).toMatchObject({ text: 'um' })
  })
})
