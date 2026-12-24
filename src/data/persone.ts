// Dati di esempio. Persone e messaggi non sono reali.

export const CLIENTE = { nome: 'Giulia' }

export const MESSAGGIO_INIZIALE = 'L\u2019ultima volta ti ho vista più sciolta sulle spalle. Ripartiamo da lì.'

export interface VoceDiario {
  /** Giorni fa: 0 = oggi. Salvato così per restare corretto tra una visita e l'altra. */
  giorniFa: number
  testo: string
}

/**
 * Come è arrivata Giulia nei 6 giorni prima di oggi, dal più lontano a ieri.
 * Indice della prima domanda del check-in; null = nessun check-in quel giorno.
 */
export const SETTIMANA_ESEMPIO: (number | null)[] = [2, 1, null, 0, 2, 2]

export const DIARIO_INIZIALE: VoceDiario[] = [
  { giorniFa: 1, testo: 'Quattro respiri' },
  { giorniFa: 3, testo: 'Lezione Reformer con Daniela' },
  { giorniFa: 5, testo: 'Una tavola apparecchiata' },
]
