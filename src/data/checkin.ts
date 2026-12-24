// Testi provvisori, presi dal prototipo: vanno validati da Daniela.

export interface Domanda {
  testo: string
  pilastro: 'Consapevolezza' | 'Autenticità' | 'Presenza'
  opzioni: string[]
}

export const DOMANDE: Domanda[] = [
  { testo: 'Come arrivi, adesso?', pilastro: 'Consapevolezza', opzioni: ['Senza energie', 'In tensione', 'In equilibrio', 'Con slancio'] },
  { testo: 'Di cosa hai bisogno davvero?', pilastro: 'Autenticità', opzioni: ['Muovermi', 'Rallentare', 'Nutrirmi bene', 'Fare ordine'] },
  { testo: 'Quanto spazio puoi darti?', pilastro: 'Presenza', opzioni: ['2 minuti', '10 minuti', '30 minuti'] },
]

export interface Gesto {
  titolo: string
  testo: string
}

// GESTI[bisogno][tempo]: 4 bisogni per 3 durate, 12 gesti.
export const GESTI: Gesto[][] = [
  [
    { titolo: 'Sciogli le spalle', testo: 'In piedi, cinque rotazioni lente per lato. Fermati dove senti resistenza.' },
    { titolo: 'Una camminata senza telefono', testo: 'Dieci minuti fuori. Nota tre cose che di solito non vedi.' },
    { titolo: 'Mobilità sul tappetino', testo: 'Colonna, anche, spalle. Scegli il ritmo che oggi ti è possibile.' },
  ],
  [
    { titolo: 'Quattro respiri', testo: 'Inspira per 4, espira per 6. Fissa un punto davanti a te.' },
    { titolo: 'Silenzio attivo', testo: 'Chiudi gli occhi e ascolta i suoni intorno. Poi scrivine tre.' },
    { titolo: 'Mezz\u2019ora senza schermi', testo: 'Un tè, un libro o niente. Lascia il telefono in un\u2019altra stanza.' },
  ],
  [
    { titolo: 'Il primo boccone', testo: 'Al prossimo pasto, assaggia il primo boccone senza fare altro.' },
    { titolo: 'Una tavola apparecchiata', testo: 'Prepara il posto anche se mangi da solo. Siediti prima di iniziare.' },
    { titolo: 'Cucina una ricetta semplice', testo: 'Scegline una dalla Tavola e preparala senza fretta.' },
  ],
  [
    { titolo: 'Una cosa sola', testo: 'Scrivi la cosa che conta oggi. Il resto può aspettare.' },
    { titolo: 'Svuota la testa', testo: 'Scrivi tutto ciò che hai in mente, poi cerchia una sola riga.' },
    { titolo: 'Dispensa in ordine', testo: 'Un ripiano. Metti davanti ciò che vuoi usare questa settimana.' },
  ],
]

/** Apertura della porta dopo 0, 1, 2 e 3 risposte. */
export const APERTURA_CHECKIN = [0.03, 0.2, 0.42, 1]

/** Respiro guidato: 4 cicli, 4 secondi dentro e 6 fuori. */
export const RESPIRO = { cicli: 4, dentro: 4, fuori: 6, attesa: 1.6, chiusa: 0.06 }
