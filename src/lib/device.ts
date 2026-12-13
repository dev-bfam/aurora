// No iPhone, o Safari apaga os dados de um site que fica 7 dias sem ser aberto. Instalado na
// tela de início, o app fica de fora dessa limpeza: por isso o aviso só aparece no iPhone e
// no iPad, e some depois de instalado.
export function needsHomeScreenInstall(): boolean {
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  const installed = window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
  return apple && !installed
}
