const PATHS = {
  receitas: <><path d="M6 3h9l3 3v15H6z" /><path d="M9 10h6M9 14h6M9 18h4" /></>,
  condutas: <><rect x="5" y="4" width="14" height="17" rx="1" /><path d="M9 4h6v3H9z" /><path d="M9 13l2 2 4-4" /></>,
  calculos: <><rect x="5" y="3" width="14" height="18" rx="1" /><path d="M8 7h8" /><path d="M8.5 12h0M12 12h0M15.5 12h0M8.5 16h0M12 16h0M15.5 16h0" strokeWidth="2.5" /></>,
  pacientes: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>,
  mais: <path d="M5 12h0M12 12h0M19 12h0" strokeWidth="3" />,
  voltar: <path d="M15 5l-7 7 7 7" />,
  copiar: <><rect x="9" y="9" width="11" height="11" rx="1" /><path d="M5 15V5a1 1 0 0 1 1-1h9" /></>,
}

export type IconName = keyof typeof PATHS

export function Icon({ name }: { name: IconName }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[22px] flex-none fill-none stroke-current stroke-[1.75] [stroke-linecap:round] [stroke-linejoin:round]">
      {PATHS[name]}
    </svg>
  )
}
