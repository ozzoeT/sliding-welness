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
    testo: 'Come sta Giulia e com’è andata a casa. Il check-in c’è solo se lo condivide.',
  },
  {
    tab: 'oggi',
    zona: 'z-conferme',
    titolo: 'Le richieste in un posto solo',
    testo: 'Lezioni, sale, Sessione 0. Confermi con un tocco e Giulia lo vede subito.',
  },
  {
    tab: 'clienti',
    zona: 'z-clienti',
    titolo: 'Le tue persone',
    testo: 'In cima chi ha bisogno di te. Tocca un nome per aprire la sua pagina.',
  },
  {
    tab: 'clienti',
    cliente: 'Giulia',
    zona: 'z-scheda',
    titolo: 'La scheda la decidi tu',
    testo: 'Aggiungi o togli esercizi, poi invia. Un fastidio la mette in pausa finché non la riattivi.',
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
    testo: 'Prima a chi ha lezioni in scadenza, poi alla persona successiva.',
  },
]
