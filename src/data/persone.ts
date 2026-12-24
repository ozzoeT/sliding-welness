// Dati di esempio. Persone e messaggi non sono reali.
import type { Percezione, Versione } from './esercizi'

export const CLIENTE = { nome: 'Giulia', iniziale: 'G' }

export const MESSAGGIO_INIZIALE = 'L\u2019ultima volta ti ho vista più sciolta sulle spalle. Ripartiamo da lì.'

export interface VoceDiario {
  /** Giorni fa: 0 = oggi. Salvato così per restare corretto tra una visita e l'altra. */
  giorniFa: number
  testo: string
  tipo?: 'gesto' | 'sessione' | 'lezione'
}

export const DIARIO_INIZIALE: VoceDiario[] = [
  { giorniFa: 1, testo: 'Quattro respiri', tipo: 'gesto' },
  { giorniFa: 3, testo: 'Lezione Reformer con Daniela', tipo: 'lezione' },
  { giorniFa: 5, testo: 'Una tavola apparecchiata', tipo: 'gesto' },
]

/**
 * Come è arrivata Giulia nei 6 giorni prima di oggi, dal più lontano a ieri.
 * Indice della prima domanda del check-in; null = nessun check-in quel giorno.
 */
export const SETTIMANA_ESEMPIO: (number | null)[] = [2, 1, null, 0, 2, 2]

/** Scheda a casa che Daniela ha preparato per Giulia: indici in ESERCIZI. */
export const SCHEDA_INIZIALE = [0, 1, 2, 5]

export interface SessioneCasa {
  giorniFa: number
  /** Esercizi completati, giri compresi. */
  fatti: number
  totale: number
  versione: Versione
  /** Come è andata, se la persona l'ha detto. */
  percezione: Percezione | null
  fastidio: boolean
  /** Esercizio in cui è comparso il fastidio; null se segnalato a fine sessione. */
  esercizioFastidio: number | null
}

/** Sessioni a casa delle ultime settimane. Due fastidi nel ponte: servono alla vista di Daniela. */
export const SESSIONI_ESEMPIO: SessioneCasa[] = [
  { giorniFa: 20, fatti: 4, totale: 4, versione: 'essenziale', percezione: 'giusta', fastidio: false, esercizioFastidio: null },
  { giorniFa: 16, fatti: 4, totale: 4, versione: 'essenziale', percezione: 'leggera', fastidio: false, esercizioFastidio: null },
  { giorniFa: 13, fatti: 3, totale: 4, versione: 'essenziale', percezione: null, fastidio: true, esercizioFastidio: 1 },
  { giorniFa: 9, fatti: 8, totale: 8, versione: 'media', percezione: 'giusta', fastidio: false, esercizioFastidio: null },
  { giorniFa: 6, fatti: 2, totale: 8, versione: 'media', percezione: null, fastidio: true, esercizioFastidio: 1 },
  { giorniFa: 2, fatti: 8, totale: 8, versione: 'media', percezione: 'giusta', fastidio: false, esercizioFastidio: null },
]
