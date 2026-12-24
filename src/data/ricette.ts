// Ricette di Daniela Lapenna da The Wellness Table (sliding-doors.blog), lette il 24/12/2026.
// Testi abbreviati per la demo: la ricetta completa resta sul blog, con il link in ogni scheda.

export interface Ingrediente {
  nome: string
  /** Quantità per la dose base; [min, max] per un intervallo; null se «a piacere» o «quanto basta». */
  q: number | [number, number] | null
  /** Unità al singolare e al plurale, es. ['g', 'g'] o ['cucchiaino', 'cucchiaini']. */
  u?: [string, string]
  /** Testo al posto della quantità, es. «A piacere». */
  testo?: string
  /** Reparto del supermercato; assente se non va comprato (acqua di cottura). */
  reparto?: string
  /** Dove cercarlo dentro il reparto. */
  dove?: string
  /** Nome nella lista della spesa, se diverso. */
  perSpesa?: string
}

export interface Ricetta {
  id: string
  numero: string
  titolo: string
  sottotitolo: string
  info: string[]
  /** Dose base e come si chiama: «porzione», «preparazione base»… */
  base: number
  dose: [string, string]
  ingredienti: Ingrediente[]
  nota?: string
  passi: string[]
  allergeni?: string
  prompt: { titolo: string; domanda: string }
  url: string
}

const G: [string, string] = ['g', 'g']

export const RICETTE: Ricetta[] = [
  {
    id: 'zuppa',
    numero: 'Nº 06',
    titolo: 'Continuità d’inverno: zuppa veloce di lenticchie e verdure',
    sottotitolo: 'Calda, semplice, replicabile. Non la ricetta perfetta: quella che riesci a rifare.',
    info: ['Un’unica pentola', '15–20 minuti'],
    base: 2,
    dose: ['porzione', 'porzioni'],
    ingredienti: [
      { nome: 'Lenticchie cotte, anche in vetro, sciacquate', perSpesa: 'Lenticchie cotte', q: 160, u: G, reparto: 'Legumi e conserve', dove: 'Vasetti in vetro' },
      { nome: 'Carota', q: 1, u: ['carota', 'carote'], reparto: 'Ortofrutta' },
      { nome: 'Sedano', q: 1, u: ['costa', 'coste'], reparto: 'Ortofrutta' },
      { nome: 'Cipolla', q: 0.5, u: ['cipolla', 'cipolle'], reparto: 'Ortofrutta' },
      { nome: 'Zucca oppure zucchine a cubetti', perSpesa: 'Zucca oppure zucchine', q: [200, 250], u: G, reparto: 'Ortofrutta', dove: 'Anche verdure surgelate' },
      { nome: 'Acqua oppure brodo leggero', q: [600, 700], u: ['ml', 'ml'], reparto: 'Dispensa', dove: 'Brodi e preparati' },
      { nome: 'Olio extravergine d’oliva a crudo', perSpesa: 'Olio extravergine d’oliva', q: 1, u: ['cucchiaio', 'cucchiai'], reparto: 'Oli e condimenti' },
      { nome: 'Rosmarino, curcuma e pepe', q: null, testo: 'A piacere, facoltativi', reparto: 'Spezie ed erbe aromatiche' },
      { nome: 'Pane integrale tostato, opzionale', perSpesa: 'Pane integrale', q: 1, u: ['fetta', 'fette'], reparto: 'Pane e prodotti da forno' },
    ],
    nota: 'Al posto di carota, sedano e cipolla puoi usare un mix di verdure per soffritto surgelato. Usa lenticchie già cotte: con quelle secche i tempi cambiano.',
    passi: [
      'Metti in pentola le verdure tagliate a pezzi piccoli e l’acqua o il brodo leggero. Cuoci per circa 10 minuti.',
      'Unisci le lenticchie già cotte e sciacquate. Prosegui per altri 5–8 minuti, fino alla consistenza che preferisci.',
      'Spegni il fuoco, aggiungi olio a crudo e le spezie che preferisci. Servi la zuppa calda.',
    ],
    prompt: {
      titolo: 'La continuità non chiede perfezione.',
      domanda: 'Quale abitudine potresti rendere più semplice, affinché trovi uno spazio reale nella tua quotidianità?',
    },
    url: 'https://sliding-doors.blog/continuita-inverno-zuppa-lenticchie-verdure/',
  },
  {
    id: 'spaghetti',
    numero: 'Nº 11',
    titolo: 'Spaghetti di grano saraceno e zucchine',
    sottotitolo: 'Zucchine a fili sottili, scorza di limone e mandorle croccanti. Pochi ingredienti, profumi delicati.',
    info: ['Primo piatto', 'Circa 25 minuti'],
    base: 1,
    dose: ['persona', 'persone'],
    ingredienti: [
      { nome: 'Spaghetti di grano saraceno (peso secco)', perSpesa: 'Spaghetti di grano saraceno', q: 70, u: G, reparto: 'Pasta e cereali' },
      { nome: 'Zucchine fresche', q: 150, u: G, reparto: 'Ortofrutta', dove: 'Verdure fresche' },
      { nome: 'Olio extravergine d’oliva', q: 10, u: G, reparto: 'Oli e condimenti' },
      { nome: 'Mandorle tritate', perSpesa: 'Mandorle', q: 10, u: G, reparto: 'Semi e frutta secca' },
      { nome: 'Parmigiano oppure grattugiato vegetale', q: 10, u: G, reparto: 'Formaggi e latticini', dove: 'O prodotti vegetali' },
      { nome: 'Scorza di limone non trattato', perSpesa: 'Limone non trattato', q: null, testo: 'A piacere', reparto: 'Ortofrutta', dove: 'Agrumi' },
      { nome: 'Acqua di cottura', q: null, testo: 'Quanto basta' },
    ],
    nota: 'Le grammature sono una proposta per una persona. Scegli Parmigiano oppure grattugiato vegetale, non entrambi.',
    passi: [
      'Cuoci gli spaghetti seguendo i tempi della confezione. Prima di scolarli conserva poca acqua di cottura.',
      'Lava le zucchine e tagliale a fili sottili, con un coltello o un attrezzo apposito.',
      'Salta brevemente le zucchine in padella con poco olio, senza farle sfaldare.',
      'Unisci gli spaghetti alle zucchine con poca acqua di cottura. Completa con scorza di limone, mandorle e grattugiato.',
    ],
    prompt: {
      titolo: 'La semplicità come scelta.',
      domanda: 'C’è qualcosa nella tua quotidianità che potresti rendere più semplice, senza rinunciare a ciò che per te conta?',
    },
    url: 'https://sliding-doors.blog/spaghetti-grano-saraceno-zucchine/',
  },
  {
    id: 'burger',
    numero: 'Nº 10',
    titolo: 'Burger di ceci al rosmarino',
    sottotitolo: 'Piccoli burger di ceci con Parmigiano e semi di sesamo, cotti al forno.',
    info: ['Forno a 180 °C', 'Cottura 10–15 minuti'],
    base: 1,
    dose: ['preparazione base', 'preparazioni base'],
    ingredienti: [
      { nome: 'Ceci già lessati e scolati', perSpesa: 'Ceci già lessati', q: 120, u: G, reparto: 'Legumi e conserve' },
      { nome: 'Cipolla', q: null, testo: 'A piacere', reparto: 'Ortofrutta' },
      { nome: 'Rosmarino', q: null, testo: 'A piacere', reparto: 'Ortofrutta', dove: 'Erbe aromatiche' },
      { nome: 'Pangrattato', q: 1, u: ['cucchiaino', 'cucchiaini'], reparto: 'Pane e prodotti da forno' },
      { nome: 'Parmigiano', q: 1, u: ['cucchiaino raso', 'cucchiaini rasi'], reparto: 'Formaggi e latticini' },
      { nome: 'Semi di sesamo', q: null, testo: 'A piacere', reparto: 'Semi e frutta secca' },
      { nome: 'Sale e pepe', q: null, testo: 'Quanto basta', reparto: 'Spezie ed erbe aromatiche' },
    ],
    nota: 'Per cipolla, rosmarino e sesamo non c’è una grammatura: regolali secondo il gusto e la consistenza dell’impasto.',
    passi: [
      'Se usi ceci in barattolo, scolali e sciacquali bene.',
      'Frulla i ceci con cipolla, rosmarino, pangrattato e Parmigiano.',
      'Aggiusta di sale e pepe, modella piccoli burger e cospargili con semi di sesamo.',
      'Cuoci in forno preriscaldato a 180 °C per 10–15 minuti circa, fino a doratura.',
    ],
    allergeni: 'Contiene Parmigiano (latte) e semi di sesamo. Il pangrattato tradizionale contiene in genere grano (glutine).',
    prompt: {
      titolo: 'Un momento per riflettere.',
      domanda: 'C’è una piccola abitudine in cucina che vorresti esplorare in modo diverso, senza sentirti obbligato a cambiarla?',
    },
    url: 'https://sliding-doors.blog/burger-di-ceci-al-rosmarino/',
  },
  {
    id: 'yogurt',
    numero: 'Nº 09',
    titolo: 'Cremoso allo yogurt con perle di chia e frutti rossi',
    sottotitolo: 'Strati di yogurt greco, chia idratata e un topping morbido di mirtilli e fragole.',
    info: ['Colazione o pausa', 'Chia in ammollo 15 minuti'],
    base: 1,
    dose: ['coppetta', 'coppette'],
    ingredienti: [
      { nome: 'Yogurt greco bianco senza lattosio', q: 170, u: G, reparto: 'Banco frigo', dove: 'Yogurt e prodotti senza lattosio' },
      { nome: 'Semi di chia', q: 20, u: G, reparto: 'Semi e frutta secca', dove: 'Anche nel reparto bio' },
      { nome: 'Acqua per idratare la chia', q: null, testo: 'Quanto basta' },
      { nome: 'Yogurt vegetale alla vaniglia', q: 1, u: ['cucchiaino', 'cucchiaini'], reparto: 'Banco frigo', dove: 'Alternative vegetali' },
      { nome: 'Mirtilli e fragole, peso totale', perSpesa: 'Mirtilli e fragole', q: [80, 100], u: G, reparto: 'Ortofrutta', dove: 'Anche surgelati' },
    ],
    nota: 'Gli 80–100 g di frutti rossi sono il totale di fragole e mirtilli insieme. Aggiungi l’acqua poco alla volta.',
    passi: [
      'Ammolla i semi di chia in acqua per circa 15 minuti, finché diventano gelatinosi.',
      'Scalda mirtilli e fragole al microonde per 30–40 secondi, in un contenitore adatto.',
      'In una coppetta trasparente alterna strati di yogurt greco, chia idratata e frutta.',
      'A metà aggiungi un cucchiaino di yogurt vegetale alla vaniglia.',
      'Completa con i frutti rossi e servi, oppure lascia riposare un poco in frigorifero.',
    ],
    prompt: {
      titolo: 'Ogni piccolo gesto può diventare una scelta.',
      domanda: 'C’è un piccolo gesto che vorresti introdurre nella tua giornata, senza trasformarlo in un obbligo?',
    },
    url: 'https://sliding-doors.blog/yogurt-chia-frutti-di-bosco-ricetta-strati/',
  },
]
