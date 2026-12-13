import { describe, expect, it } from 'vitest'
import { moved, ordered } from './order'

const same = (s: string) => s

describe('ordem escolhida pela usuária', () => {
  it('põe os itens na ordem guardada, e o que é novo vai para o fim na ordem do app', () => {
    expect(ordered(['DOR', 'IVAS', 'GECA', 'ITU'], ['GECA', 'DOR'], same)).toEqual(['GECA', 'DOR', 'IVAS', 'ITU'])
  })

  it('ignora na ordem guardada o que não existe mais', () => {
    expect(ordered(['DOR', 'IVAS'], ['APAGADA', 'IVAS'], same)).toEqual(['IVAS', 'DOR'])
  })

  it('sobe e desce um item, e não passa das pontas', () => {
    expect(moved(['a', 'b', 'c'], 1, -1)).toEqual(['b', 'a', 'c'])
    expect(moved(['a', 'b', 'c'], 1, 1)).toEqual(['a', 'c', 'b'])
    expect(moved(['a', 'b', 'c'], 0, -1)).toEqual(['a', 'b', 'c'])
    expect(moved(['a', 'b', 'c'], 2, 1)).toEqual(['a', 'b', 'c'])
  })
})
