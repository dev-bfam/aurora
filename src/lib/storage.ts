// O navegador pode recusar o armazenamento (dados do site bloqueados, modo restrito).
// Nesse caso o app segue funcionando, só não lembra o perfil nem o tema.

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

export function writeItem(key: string, value: string, storage: Writer | null = deviceStorage()): void {
  try {
    storage?.setItem(key, value)
  } catch (error) {
    console.error(`Não foi possível salvar "${key}" no aparelho.`, error)
  }
}
