const TRATTI = {
  // La Home è la porta del logo.
  home: 'M4 21V4h16v17M12 4v17M9.5 12v2M14.5 12v2M2 21h20',
  movimento: 'M3 19h18M5 15l5-1 4-6 5 7M6.5 11.5a1.5 1.5 0 1 0 0-.01',
  tavola: 'M3 11h18a9 9 0 0 1-18 0ZM8 21h8M9 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4',
  diario: 'M5 3h14v18H5zM9 3v18M12 8h4M12 12h4',
  lab: 'M3 21V9l9-6 9 6v12zM9 21v-7h6v7',
  oggi: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3 2',
  clienti: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 21c0-4 3.500-6 8-6s8 2 8 6',
  posti: 'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4',
  guida: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM9.500 9.500c0-3 5-3 5 0 0 2-2.500 2-2.500 4M12 17v.01',
}
export type NomeIcona = keyof typeof TRATTI

export function Icona({ nome }: { nome: NomeIcona }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={TRATTI[nome]} />
    </svg>
  )
}
