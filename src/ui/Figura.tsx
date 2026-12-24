import { ESERCIZI, type Posa } from '../data/esercizi'

type Chiave = keyof Posa

/** Disegno della figura a un punto t (0..1) tra la posa di partenza e quella di arrivo. Dal prototipo. */
export function FiguraSvg({ esercizio, t }: { esercizio: number; t: number }) {
  const { da, a } = ESERCIZI[esercizio]
  const P = (k: Chiave) => da[k]!.map((v, i) => v + (a[k]![i] - v) * t) as [number, number]
  const linea = (w: number, colore: string, ...k: Chiave[]) => (
    <polyline
      points={k.map((x) => P(x).join(',')).join(' ')}
      fill="none"
      stroke={`var(--${colore})`}
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  )
  const [s, m, p] = (['s', 'm', 'p'] as const).map(P)
  const c = m.map((v, i) => 2 * v - (s[i] + p[i]) / 2)
  const h = P('h')
  return (
    <>
      <path d="M24 178H344" stroke="var(--accent)" strokeWidth="5" strokeLinecap="round" />
      {da.k2 && linea(13, 'glass', 'p', 'k2', 'a2')}
      {da.e2 && linea(9, 'glass', 's', 'e2', 'w2')}
      <path d={`M${s}Q${c} ${p}`} fill="none" stroke="var(--fg)" strokeWidth="23" strokeLinecap="round" />
      {linea(8, 'fg', 'h', 's')}
      {linea(14, 'fg', 'p', 'k', 'a')}
      {linea(9, 'arm', 's', 'e', 'w')}
      <circle cx={h[0]} cy={h[1]} r="14" fill="var(--fg)" />
    </>
  )
}

/** Miniatura statica, posa di arrivo. */
export function Miniatura({ esercizio }: { esercizio: number }) {
  return (
    <svg viewBox="30 50 310 140" aria-hidden="true">
      <FiguraSvg esercizio={esercizio} t={1} />
    </svg>
  )
}
