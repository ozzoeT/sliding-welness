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

/** Altre clienti di Daniela, per i posti che si liberano. Dati di esempio. */
export interface Candidata {
  nome: string
  /** Lezioni ancora da usare nel percorso. */
  lezioni: number
  /** Fra quanti giorni scadono le lezioni; null se non scadono a breve. */
  scadeTraGiorni: number | null
  /** Giorni dall'ultima lezione o dall'ultimo check-in. */
  assenteDa: number
  nota: string
}

export const CANDIDATE: Candidata[] = [
  { nome: 'Marta', lezioni: 2, scadeTraGiorni: null, assenteDa: 9, nota: '2 lezioni, manca da 9 giorni' },
  { nome: 'Paolo', lezioni: 0, scadeTraGiorni: null, assenteDa: 21, nota: 'percorso finito, da ricontattare' },
  { nome: 'Carla', lezioni: 1, scadeTraGiorni: 6, assenteDa: 4, nota: '1 lezione, scade tra 6 giorni' },
]

export const POSTI_INIZIALI = [{ id: 'oggi-16', etichetta: 'oggi alle 16:00' }]

export const DA_RISENTIRE = [
  { nome: 'Marta', nota: '9 giorni senza check-in, 2 lezioni da usare' },
  { nome: 'Paolo', nota: 'Ha finito il percorso da 4, nessun rinnovo' },
]

export const AGENDA_OGGI = [
  { ora: '9:30', nome: 'Elena', cosa: 'Reformer 1:1' },
  { ora: '11:00', nome: 'Sara', cosa: 'Educazione alimentare' },
  { ora: '13:00', nome: 'Luca', cosa: 'Reformer 1:1' },
  { ora: '18:30', nome: 'Nadia', cosa: 'Reformer 1:1' },
  { ora: '19:30', nome: 'Irene', cosa: 'Reformer 1:1' },
]

/** Profili di esempio degli altri clienti. Solo Giulia è collegata alla vista trainee. */
export interface Profilo {
  nome: string
  percorso: string
  righe: string[]
  /** Perché guardarla per prima; assente se non c'è nulla da fare. */
  avviso?: string
}

export const ALTRI_CLIENTI: Profilo[] = [
  {
    nome: 'Carla',
    percorso: 'Reformer 1:1',
    righe: ['Ha ancora 1 lezione, scade tra 6 giorni.', 'Ultima lezione 4 giorni fa.'],
    avviso: 'La sua lezione scade tra 6 giorni',
  },
  {
    nome: 'Marta',
    percorso: 'Reformer 1:1',
    righe: ['Ha ancora 2 lezioni da usare.', 'Non fa un check-in da 9 giorni.'],
    avviso: 'Manca da 9 giorni',
  },
  {
    nome: 'Paolo',
    percorso: 'Percorso da 4 lezioni, finito',
    righe: ['Non ha rinnovato.', 'Ultima lezione 21 giorni fa.'],
    avviso: 'Percorso finito, da ricontattare',
  },
  { nome: 'Elena', percorso: 'Reformer 1:1', righe: ['3 lezioni fatte su 8.', 'Ha seguito la scheda a casa ieri.'] },
  { nome: 'Irene', percorso: 'Reformer 1:1', righe: ['6 lezioni fatte su 8.'] },
  { nome: 'Luca', percorso: 'Reformer 1:1', righe: ['1 lezione fatta su 4.', 'Oggi è la sua seconda volta sul Reformer.'] },
  { nome: 'Nadia', percorso: 'Reformer 1:1', righe: ['5 lezioni fatte su 12.'] },
  { nome: 'Sara', percorso: 'Educazione alimentare', righe: ['Secondo incontro oggi.', 'Sta provando la spesa con la lista.'] },
]
