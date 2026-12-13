import { describe, expect, it } from 'vitest'
import { emptyEdits, record } from '../domain/edits'
import { BACKUP_MAX_BYTES, backupFile, readBackup } from './backup'
import { EMPTY_PROFILE } from './profile'

const edits = record(emptyEdits(), 'minhas', 'u1', {
  at: '2026-12-12T10:00:00.000Z',
  action: 'set',
  value: { id: 'u1', category: 'DOR', title: 'Dor', kind: 'text', text: 'Dipirona' },
})
const data = { edits, profile: { ...EMPTY_PROFILE, name: 'Dra. Teste' }, favorites: ['rx1'], saved: { antibiotics: ['Ceftriaxona 1g EV 12/12h'], extras: [] }, order: [['escores', ['gcs', 'cha2ds2']] as const] }

describe('cópia das edições em arquivo', () => {
  it('o arquivo exportado volta igual ao importar', () => {
    const file = backupFile(data, new Date('2026-12-12T15:00:00.000Z'))
    expect(file.name).toBe('aurora-copia-2026-12-12.json')
    expect(readBackup(file.text)).toEqual(data)
  })

  it('recusa arquivo que não é cópia do Aurora, estragado ou grande demais', () => {
    expect(readBackup('não é json')).toBeNull()
    expect(readBackup(JSON.stringify({ app: 'outro', version: 1, edits }))).toBeNull()
    expect(readBackup(JSON.stringify({ app: 'aurora', version: 2, edits }))).toBeNull()
    expect(readBackup(JSON.stringify({ app: 'aurora', version: 1, edits: { version: 1, items: [{ id: 'x' }] } }))).toBeNull()
    expect(readBackup(' '.repeat(BACKUP_MAX_BYTES + 1))).toBeNull()
  })

  it('perfil e favoritos estranhos entram limpos', () => {
    const text = JSON.stringify({ app: 'aurora', version: 1, edits, profile: { name: 7, crm: 'x'.repeat(500) }, favorites: ['rx1', 5, {}] })
    const read = readBackup(text)
    expect(read?.profile).toEqual({ name: '', crm: 'x'.repeat(160), city: '', header: '' })
    expect(read?.favorites).toEqual(['rx1'])
  })

  it('cópia feita antes dos itens salvos e da ordem ainda entra, com os dois vazios', () => {
    const old = JSON.stringify({ app: 'aurora', version: 1, edits, profile: EMPTY_PROFILE, favorites: [] })
    expect(readBackup(old)?.saved).toEqual({ antibiotics: [], extras: [] })
    expect(readBackup(old)?.order).toEqual([])
  })
})
