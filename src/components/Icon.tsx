const PATHS = {
  receitas: <><path d="M6 3h9l3 3v15H6z" /><path d="M9 10h6M9 14h6M9 18h4" /></>,
  plantao: <><rect x="5" y="4" width="14" height="17" rx="1" /><path d="M9 4h6v3H9z" /><path d="M9 13l2 2 4-4" /></>,
  calculos: <><rect x="5" y="3" width="14" height="18" rx="1" /><path d="M8 7h8" /><path d="M8.5 12h0M12 12h0M15.5 12h0M8.5 16h0M12 16h0M15.5 16h0" strokeWidth="2.5" /></>,
  documentos: <><path d="M7 3h7l4 4v14H7z" /><path d="M14 3v4h4" /><path d="M10 17c1-1 2-1 3 0s2 1 3 0" /></>,
  mais: <path d="M5 12h0M12 12h0M19 12h0" strokeWidth="3" />,
  abrir: <path d="M6 9l6 6 6-6" />,
  voltar: <path d="M15 5l-7 7 7 7" />,
  copiar: <><rect x="9" y="9" width="11" height="11" rx="1" /><path d="M5 15V5a1 1 0 0 1 1-1h9" /></>,
  imprimir: <><path d="M7 9V3h10v6" /><rect x="3" y="9" width="18" height="8" rx="1" /><path d="M7 14h10v7H7z" /></>,
  buscar: <><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.5-4.5" /></>,
  estrela: <path d="M12 3.5l2.6 5.3 5.9.9-4.25 4.1 1 5.8L12 16.9l-5.25 2.7 1-5.8L3.5 9.7l5.9-.9z" />,
}

export type IconName = keyof typeof PATHS

export function Icon({ name, filled }: { name: IconName; filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`size-[22px] flex-none ${filled ? 'fill-current' : 'fill-none'} stroke-current stroke-[1.75] [stroke-linecap:round] [stroke-linejoin:round]`}>
      {PATHS[name]}
    </svg>
  )
}
