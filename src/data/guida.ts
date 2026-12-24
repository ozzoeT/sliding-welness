export type TabDaniela = 'oggi' | 'clienti' | 'posti' | 'guida'

export interface PassoGuida {
  tab: TabDaniela
  /** Persona da aprire, se il passo è nella sua pagina. */
  cliente?: string
  /** id della zona da mostrare nella schermata. */
  zona: string
  titolo: string
  testo: string
}

/** Percorso guidato di Daniela: ogni passo la porta sulla schermata vera. */
export const GUIDA: PassoGuida[] = [
  {
    tab: 'oggi',
    zona: 'z-riepilogo',
    titolo: 'Arrivi già preparata',
    testo: 'Leggi in 20 secondi come sta una persona, qui Giulia, e com’è andata a casa. Il check-in lo vedi solo se lo condivide.',
  },
  {
    tab: 'oggi',
    zona: 'z-conferme',
    titolo: 'Le richieste in un posto solo',
    testo: 'Lezioni, sale, Sessione 0: arrivano tutte qui. Quando confermi una lezione o una sala, Giulia lo vede subito.',
  },
  {
    tab: 'clienti',
    zona: 'z-clienti',
    titolo: 'Le tue persone',
    testo: 'In cima trovi chi ha bisogno di te: un fastidio, una lezione che scade, qualcuno che manca da un po’. Tocca un nome per aprirlo.',
  },
  {
    tab: 'clienti',
    cliente: 'Giulia',
    zona: 'z-scheda',
    titolo: 'La scheda la decidi tu',
    testo: 'Tocca un esercizio per aggiungerlo o toglierlo, poi invia. Se Giulia sente un fastidio, la scheda si ferma finché non la riattivi.',
  },
  {
    tab: 'clienti',
    cliente: 'Giulia',
    zona: 'z-messaggio',
    titolo: 'Due righe, al momento giusto',
    testo: 'Il tuo messaggio compare nella Home di Giulia, accanto al gesto del giorno.',
  },
  {
    tab: 'posti',
    zona: 'z-posti',
    titolo: 'I posti liberi si propongono da soli',
    testo: 'Prima a chi ha lezioni in scadenza. Se non risponde, si passa alla persona successiva.',
  },
]
