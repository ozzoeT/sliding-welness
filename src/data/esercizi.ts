// Esercizi, durate e testi provvisori, dal prototipo: vanno validati da Daniela prima dell'uso reale.

type Punto = [number, number]
/** Articolazioni della figura: h testa, s spalla, m schiena, p bacino, k ginocchio, a caviglia, e gomito, w polso; 2 = arto opposto. */
export type Posa = Partial<Record<'h' | 's' | 'm' | 'p' | 'k' | 'a' | 'e' | 'w' | 'k2' | 'a2' | 'e2' | 'w2', Punto>> &
  Record<'h' | 's' | 'm' | 'p' | 'k' | 'a' | 'e' | 'w', Punto>

export interface Esercizio {
  id: number
  nome: string
  secondi: number
  istruzione: string
  /** Posa di partenza e posa di arrivo: la figura oscilla tra le due. */
  da: Posa
  a: Posa
}

const SU: Posa = { h: [70, 154], s: [104, 160], m: [150, 160], p: [200, 162], k: [240, 112], a: [272, 166], e: [140, 167], w: [178, 168] }
const QU: Posa = { h: [84, 96], s: [120, 102], m: [166, 112], p: [212, 106], k: [214, 166], a: [268, 168], e: [121, 136], w: [118, 168] }

export const ESERCIZI: Esercizio[] = [
  {
    id: 0,
    nome: 'Respiro laterale',
    secondi: 40,
    istruzione: 'Mani sulle costole. Inspira e allargale di lato, espira e lasciale chiudere.',
    da: { ...SU, e: [132, 164], w: [158, 150] },
    a: { ...SU, m: [150, 150], e: [132, 160], w: [158, 139] },
  },
  {
    id: 1,
    nome: 'Ponte',
    secondi: 45,
    istruzione: 'Piedi ben appoggiati. Espira e solleva il bacino, inspira in alto, poi scendi piano.',
    da: SU,
    a: { ...SU, m: [150, 138], p: [196, 122], k: [257, 104] },
  },
  {
    id: 2,
    nome: 'Gatto e mucca',
    secondi: 40,
    istruzione: 'Mani sotto le spalle. Arrotonda la schiena espirando, poi allungala inspirando.',
    da: { ...QU, h: [84, 88], m: [166, 118] },
    a: { ...QU, h: [94, 128], m: [166, 74] },
  },
  {
    id: 3,
    nome: 'Tocco del piede',
    secondi: 45,
    istruzione: 'Gambe piegate in alto. Abbassa un piede alla volta, tenendo il bacino fermo.',
    da: { ...SU, k: [214, 100], a: [274, 106], k2: [214, 100], a2: [274, 106], e: [107, 128], w: [110, 94] },
    a: { ...SU, k: [214, 100], a: [274, 106], k2: [242, 113], a2: [280, 166], e: [107, 128], w: [110, 94] },
  },
  {
    id: 4,
    nome: 'Braccio e gamba opposti',
    secondi: 45,
    istruzione: 'Allunga un braccio e la gamba opposta. Fermati prima che la schiena si inarchi.',
    da: { ...QU, k2: [214, 166], a2: [268, 168], e2: [121, 136], w2: [118, 168] },
    a: { ...QU, h: [84, 100], m: [166, 106], k2: [274, 102], a2: [332, 98], e2: [88, 94], w2: [54, 86] },
  },
  {
    id: 5,
    nome: 'Posizione del bambino',
    secondi: 40,
    istruzione: 'Siediti sui talloni e allunga le braccia. Respira nella schiena.',
    da: { h: [108, 156], s: [138, 148], m: [188, 128], p: [236, 142], k: [188, 167], a: [252, 168], e: [104, 167], w: [66, 168] },
    a: { h: [108, 158], s: [138, 150], m: [188, 120], p: [236, 142], k: [188, 167], a: [252, 168], e: [102, 167], w: [62, 168] },
  },
]

/** Le tre versioni della stessa scheda, come in Balanced Way: cambia il numero di giri. */
export const VERSIONI = [
  { id: 'essenziale', nome: 'Essenziale', giri: 1, per: 'Per i giorni pieni' },
  { id: 'media', nome: 'Media', giri: 2, per: 'Quando hai un po’ di tempo' },
  { id: 'completa', nome: 'Completa', giri: 3, per: 'Quando puoi darti spazio' },
] as const

export type Versione = (typeof VERSIONI)[number]['id']

export const giriDi = (v: Versione) => VERSIONI.find((x) => x.id === v)!.giri

/** Minuti, arrotondati, almeno 1. */
export const minuti = (esercizi: number[], giri = 1) =>
  Math.max(1, Math.round((esercizi.reduce((n, i) => n + ESERCIZI[i].secondi, 0) * giri) / 60))

export const PERCEZIONI = ['leggera', 'giusta', 'faticosa'] as const
export type Percezione = (typeof PERCEZIONI)[number]
