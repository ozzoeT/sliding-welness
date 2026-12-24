// Testi della bussola di slidingdoorsconsulting.com/crea-il-tuo-percorso/, letti il 24/12/2026.
// Solo le 4 aree del gruppo «Alimentazione, benessere e movimento».
// Titolo, parole chiave e micro-passo sono quelli mostrati dal sito per area: ho verificato solo
// con i primi tre elementi, quindi non so se il sito li cambia in base agli elementi scelti.

export interface Area {
  nome: string
  elementi: string[]
  titolo: string
  paroleChiave: string[]
  microPasso: string
}

export const AREE: Area[] = [
  {
    nome: 'Educazione alimentare & consapevolezza',
    elementi: [
      'mangio di fretta e in automatico',
      'fame nervosa o compensazioni',
      'fatico a gestire le porzioni',
      'mi sento in colpa dopo aver mangiato',
      'voglio più regolarità',
      'non so cosa scegliere quando sono stanco/a',
      'voglio organizzare meglio i pasti',
      'voglio sostenibilità, non perfezione',
    ],
    titolo: 'Consapevolezza nel quotidiano',
    paroleChiave: ['Consapevolezza', 'Gentilezza', 'Regolarità'],
    microPasso: 'Un gesto di consapevolezza + una regola gentile per rendere le scelte più regolari.',
  },
  {
    nome: 'Food Shopper & organizzazione della spesa',
    elementi: [
      'faccio la spesa senza una vera organizzazione',
      'fatico a leggere e confrontare le etichette',
      'compro più del necessario',
      'non so come costruire una lista della spesa efficace',
      'voglio scegliere con più consapevolezza',
      'mi servono alternative semplici e pratiche',
      'voglio organizzare dispensa e frigorifero',
      'voglio rendere la spesa più coerente con le mie abitudini',
    ],
    titolo: 'Scelte più semplici e consapevoli',
    paroleChiave: ['Scelta', 'Semplicità', 'Organizzazione'],
    microPasso: 'Una lista essenziale + un criterio semplice per leggere, confrontare e scegliere.',
  },
  {
    nome: 'Wellbeing - abitudini & energia',
    elementi: [
      'sonno disordinato',
      'energia altalenante',
      'routine incoerenti',
      'non riesco a mantenere le abitudini',
      'mi manca organizzazione semplice',
      'stress che impatta sul quotidiano',
      'mi sento "spento/a"',
      'voglio un piano realistico',
    ],
    titolo: 'Abitudini che reggono',
    paroleChiave: ['Equilibrio', 'Recupero', 'Ritmo'],
    microPasso: 'Routine minima + strategia "se succede X, allora faccio Y".',
  },
  {
    nome: 'Posturale & movimento consapevole',
    elementi: [
      'passo molte ore nella stessa posizione',
      'mi sento rigido/a nei movimenti',
      'voglio migliorare la consapevolezza del corpo',
      'fatico a mantenere una routine di movimento',
      'voglio muovermi con più controllo',
      'cerco un lavoro graduale e sostenibile',
      'voglio integrare mobilità e respirazione',
      'voglio sentirmi più stabile e coordinato/a',
    ],
    titolo: 'Movimento consapevole',
    paroleChiave: ['Consapevolezza', 'Mobilità', 'Presenza'],
    microPasso: 'Un breve momento di osservazione del corpo + una routine di movimento sostenibile.',
  },
]

/** Sessione 0 come indicata nella pagina della bussola. Altre pagine del sito dicono altro: da chiarire con l'imprenditore. */
export const SESSIONE_0 = {
  minuti: 50,
  prezzo: 20,
  testo:
    'La tua Sessione 0 di 50 minuti, del valore di 20 €, sarà gratuita. Se deciderai di proseguire, avrai 20 € di credito sul percorso.',
}
