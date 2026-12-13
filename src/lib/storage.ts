// O navegador pode recusar o armazenamento (dados do site bloqueados, modo restrito).
// Nesse caso o app segue funcionando, só não lembra o perfil e o tema; quem salva uma
// edição, uma favorita, um item da prescrição ou a ordem recebe o aviso de que não ficou guardado.

export type Reader = Pick<Storage, 'getItem'>
export type Writer = Pick<Storage, 'setItem'>

function deviceStorage(): Storage | null {
  try {
    return window.localStorage ?? null
  } catch (error) {
    console.error('Armazenamento do aparelho indisponível.', error)
    return null
  }
}

export function readItem(key: string, storage: Reader | null = deviceStorage()): string | null {
  try {
    return storage?.getItem(key) ?? null
  } catch (error) {
    console.error(`Não foi possível ler "${key}" do aparelho.`, error)
    return null
  }
}

export function writeItem(key: string, value: string, storage: Writer | null = deviceStorage()): boolean {
  if (!storage) return false
  try {
    storage.setItem(key, value)
    return true
  } catch (error) {
    console.error(`Não foi possível salvar "${key}" no aparelho.`, error)
    return false
  }
}

export function removeItem(key: string, storage: Pick<Storage, 'removeItem'> | null = deviceStorage()): boolean {
  if (!storage) return false
  try {
    storage.removeItem(key)
    return true
  } catch (error) {
    console.error(`Não foi possível apagar "${key}" do aparelho.`, error)
    return false
  }
}
