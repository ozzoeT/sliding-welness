import { DOMANDE, GESTI, type Gesto } from '../data/checkin'
import { DIARIO_INIZIALE, MESSAGGIO_INIZIALE, type VoceDiario } from '../data/persone'

export type Stile = 'a' | 'b' | 'c'
export type Vista = 'cliente' | 'daniela'
export type Scheda = 'oggi' | 'movimento' | 'tavola' | 'diario'

export interface Stato {
  versione: 1
  stile: Stile
  /** Vista mostrata sotto i 1000 px. Sopra, cliente e Daniela sono affiancati. */
  vista: Vista
  scheda: Scheda
  /** Indici delle risposte al check-in, da 0 a 3. */
  risposte: number[]
  fatto: boolean
  condiviso: boolean
  messaggio: string
  diario: VoceDiario[]
}

export const statoIniziale = (): Stato => ({
  versione: 1,
  stile: 'a',
  vista: 'cliente',
  scheda: 'oggi',
  risposte: [],
  fatto: false,
  condiviso: false,
  messaggio: MESSAGGIO_INIZIALE,
  diario: DIARIO_INIZIALE.map((v) => ({ ...v })),
})

export type Azione =
  | { tipo: 'rispondi'; indice: number }
  | { tipo: 'indietro' }
  | { tipo: 'rifai' }
  | { tipo: 'fatto' }
  | { tipo: 'condividi' }
  | { tipo: 'scheda'; scheda: Scheda }
  | { tipo: 'stile'; stile: Stile }
  | { tipo: 'vista'; vista: Vista }
  | { tipo: 'ricomincia' }

export function riduci(s: Stato, a: Azione): Stato {
  switch (a.tipo) {
    case 'rispondi': {
      const n = s.risposte.length
      if (n >= DOMANDE.length || a.indice < 0 || a.indice >= DOMANDE[n].opzioni.length) return s
      return { ...s, risposte: [...s.risposte, a.indice] }
    }
    case 'indietro':
      if (!s.risposte.length || s.risposte.length >= DOMANDE.length) return s
      return { ...s, risposte: s.risposte.slice(0, -1) }
    case 'rifai': {
      // Il gesto segnato oggi esce dal diario: il check-in riparte da zero.
      const diario = s.fatto ? s.diario.slice(1) : s.diario
      return { ...s, risposte: [], fatto: false, condiviso: false, diario }
    }
    case 'fatto': {
      const g = gestoDelGiorno(s)
      if (!g || s.fatto) return s
      return { ...s, fatto: true, diario: [{ giorniFa: 0, testo: g.titolo }, ...s.diario] }
    }
    case 'condividi':
      // Si condivide solo un gesto fatto, e solo per scelta della persona.
      return s.fatto ? { ...s, condiviso: !s.condiviso } : s
    case 'scheda':
      return { ...s, scheda: a.scheda }
    case 'stile':
      return { ...s, stile: a.stile }
    case 'vista':
      return { ...s, vista: a.vista }
    case 'ricomincia':
      return { ...statoIniziale(), stile: s.stile, vista: s.vista }
  }
}

export const checkInCompleto = (s: Stato) => s.risposte.length === DOMANDE.length

export function gestoDelGiorno(s: Stato): Gesto | null {
  if (!checkInCompleto(s)) return null
  return GESTI[s.risposte[1]][s.risposte[2]]
}

/** Che cosa vede Daniela: solo ciò che la persona ha scelto di condividere. */
export function condivisoConDaniela(s: Stato): { stato: string; bisogno: string; gesto: string } | null {
  const g = gestoDelGiorno(s)
  if (!g || !s.fatto || !s.condiviso) return null
  return {
    stato: DOMANDE[0].opzioni[s.risposte[0]].toLowerCase(),
    bisogno: DOMANDE[1].opzioni[s.risposte[1]].toLowerCase(),
    gesto: g.titolo,
  }
}
