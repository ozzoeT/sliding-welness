import { DOMANDE, GESTI, type Gesto } from '../data/checkin'
import { giriDi, type Percezione, type Versione } from '../data/esercizi'
import { PERCORSO } from '../data/orari'
import { candidateLibere } from './posti'
import {
  DIARIO_INIZIALE,
  MESSAGGIO_INIZIALE,
  POSTI_INIZIALI,
  SCHEDA_INIZIALE,
  SESSIONI_ESEMPIO,
  type SessioneCasa,
  type VoceDiario,
} from '../data/persone'

export type Stile = 'a' | 'b' | 'c'
export type Vista = 'cliente' | 'daniela'
export type Sezione = 'oggi' | 'movimento' | 'tavola' | 'diario'

export interface Prenotazione {
  orario: string
  /** Come sul sito: prima è una richiesta di disponibilità, poi Daniela la conferma. */
  stato: 'richiesta' | 'confermata'
}

export interface PostoLibero {
  id: string
  etichetta: string
  /** 0 = non ancora proposto; n = proposto alla n-esima candidata in ordine. */
  propostoA: number
}

export interface Stato {
  versione: 4
  stile: Stile
  /** Vista mostrata sotto i 1000 px. Sopra, cliente e Daniela sono affiancati. */
  vista: Vista
  sezione: Sezione
  /** Indici delle risposte al check-in, da 0 a 3. */
  risposte: number[]
  fatto: boolean
  condiviso: boolean
  messaggio: string
  diario: VoceDiario[]
  /** Scheda a casa scelta da Daniela. */
  casa: { esercizi: number[]; nuova: boolean; inPausa: boolean }
  /** Versione scelta dalla persona: cambia il numero di giri. */
  versioneScheda: Versione
  sessioni: SessioneCasa[]
  prenotazioni: Prenotazione[]
  sessione0: boolean
  /** Vista Daniela: proporre da soli i posti che si liberano. */
  autoProposta: boolean
  postiLiberi: PostoLibero[]
  riempiti: { nome: string; etichetta: string }[]
  /** Tavola: dosi scelte per ricetta, ricette nella spesa, voci già prese, appunti personali. */
  dosi: Record<string, number>
  spesa: string[]
  presi: string[]
  journal: Record<string, string>
}

export const statoIniziale = (): Stato => ({
  versione: 4,
  stile: 'a',
  vista: 'cliente',
  sezione: 'oggi',
  risposte: [],
  fatto: false,
  condiviso: false,
  messaggio: MESSAGGIO_INIZIALE,
  diario: DIARIO_INIZIALE.map((v) => ({ ...v })),
  casa: { esercizi: [...SCHEDA_INIZIALE], nuova: false, inPausa: false },
  versioneScheda: 'media',
  sessioni: SESSIONI_ESEMPIO.map((x) => ({ ...x })),
  prenotazioni: [],
  sessione0: false,
  autoProposta: true,
  postiLiberi: POSTI_INIZIALI.map((p) => ({ ...p, propostoA: 1 })),
  riempiti: [],
  dosi: {},
  spesa: [],
  presi: [],
  journal: {},
})

export type Azione =
  | { tipo: 'rispondi'; indice: number }
  | { tipo: 'indietro' }
  | { tipo: 'rifai' }
  | { tipo: 'fatto' }
  | { tipo: 'condividi' }
  | { tipo: 'sezione'; sezione: Sezione }
  | { tipo: 'stile'; stile: Stile }
  | { tipo: 'vista'; vista: Vista }
  | { tipo: 'ricomincia' }
  | { tipo: 'versioneScheda'; versione: Versione }
  | { tipo: 'salvaSessione'; fatti: number; percezione: Percezione | null; fastidio: boolean; esercizioFastidio: number | null }
  | { tipo: 'prenota'; orario: string }
  | { tipo: 'annullaPrenotazione'; orario: string; etichetta?: string }
  | { tipo: 'conferma'; orario: string }
  | { tipo: 'riattiva' }
  | { tipo: 'sessione0' }
  | { tipo: 'inviaScheda'; esercizi: number[] }
  | { tipo: 'inviaMessaggio'; testo: string }
  | { tipo: 'autoProposta' }
  | { tipo: 'proponi'; posto: string }
  | { tipo: 'accetta'; posto: string }
  | { tipo: 'dosi'; ricetta: string; n: number }
  | { tipo: 'spesa'; ricetta: string }
  | { tipo: 'preso'; chiave: string }
  | { tipo: 'journal'; ricetta: string; testo: string }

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
      const i = s.fatto ? s.diario.findIndex((v) => v.giorniFa === 0 && v.tipo === 'gesto') : -1
      const diario = i < 0 ? s.diario : s.diario.filter((_, j) => j !== i)
      return { ...s, risposte: [], fatto: false, condiviso: false, diario }
    }
    case 'fatto': {
      const g = gestoDelGiorno(s)
      if (!g || s.fatto) return s
      return { ...s, fatto: true, diario: [{ giorniFa: 0, testo: g.titolo, tipo: 'gesto' }, ...s.diario] }
    }
    case 'condividi':
      // Si condivide solo un gesto fatto, e solo per scelta della persona.
      return s.fatto ? { ...s, condiviso: !s.condiviso } : s
    case 'sezione':
      return { ...s, sezione: a.sezione }
    case 'stile':
      return { ...s, stile: a.stile }
    case 'vista':
      return { ...s, vista: a.vista }
    case 'ricomincia':
      return { ...statoIniziale(), stile: s.stile, vista: s.vista }
    case 'versioneScheda':
      return { ...s, versioneScheda: a.versione }
    case 'salvaSessione': {
      if (s.casa.inPausa) return s
      const totale = s.casa.esercizi.length * giriDi(s.versioneScheda)
      const sessione: SessioneCasa = {
        giorniFa: 0,
        fatti: Math.min(Math.max(a.fatti, 0), totale),
        totale,
        versione: s.versioneScheda,
        percezione: a.fastidio ? null : a.percezione,
        fastidio: a.fastidio,
        esercizioFastidio: a.fastidio ? a.esercizioFastidio : null,
      }
      return {
        ...s,
        sessioni: [...s.sessioni, sessione],
        // Un fastidio mette in pausa la scheda finché Daniela non la riattiva.
        casa: { ...s.casa, nuova: false, inPausa: a.fastidio },
        diario: [
          { giorniFa: 0, testo: a.fastidio ? 'Sessione a casa, interrotta' : 'Sessione a casa con la scheda di Daniela', tipo: 'sessione' },
          ...s.diario,
        ],
      }
    }
    case 'prenota':
      if (daPrenotare(s) <= 0 || s.prenotazioni.some((p) => p.orario === a.orario)) return s
      return {
        ...s,
        prenotazioni: [...s.prenotazioni, { orario: a.orario, stato: 'richiesta' }],
        postiLiberi: s.postiLiberi.filter((p) => p.id !== a.orario),
      }
    case 'annullaPrenotazione': {
      const era = s.prenotazioni.find((p) => p.orario === a.orario)
      const prenotazioni = s.prenotazioni.filter((p) => p.orario !== a.orario)
      // Solo una lezione confermata occupava un posto: annullarla lo libera per qualcun altro.
      if (era?.stato !== 'confermata' || !a.etichetta) return { ...s, prenotazioni }
      const primo = s.autoProposta && candidateLibere(s.riempiti.map((r) => r.nome)).length ? 1 : 0
      return { ...s, prenotazioni, postiLiberi: [{ id: a.orario, etichetta: a.etichetta, propostoA: primo }, ...s.postiLiberi] }
    }
    case 'conferma':
      return {
        ...s,
        prenotazioni: s.prenotazioni.map((p) => (p.orario === a.orario ? { ...p, stato: 'confermata' } : p)),
      }
    case 'riattiva':
      return { ...s, casa: { ...s.casa, inPausa: false } }
    case 'sessione0':
      return { ...s, sessione0: !s.sessione0 }
    case 'inviaScheda':
      if (!a.esercizi.length) return s
      // Una scheda nuova riattiva anche quella in pausa: Daniela ha già tenuto conto del fastidio.
      return { ...s, casa: { esercizi: [...a.esercizi], nuova: true, inPausa: false } }
    case 'inviaMessaggio': {
      const t = a.testo.trim()
      return t ? { ...s, messaggio: t } : s
    }
    case 'autoProposta': {
      const on = !s.autoProposta
      const ci = candidateLibere(s.riempiti.map((r) => r.nome)).length > 0
      return {
        ...s,
        autoProposta: on,
        postiLiberi: on && ci ? s.postiLiberi.map((p) => ({ ...p, propostoA: p.propostoA || 1 })) : s.postiLiberi,
      }
    }
    case 'proponi': {
      const n = candidateLibere(s.riempiti.map((r) => r.nome)).length
      return {
        ...s,
        postiLiberi: s.postiLiberi.map((p) => (p.id === a.posto ? { ...p, propostoA: Math.min(p.propostoA + 1, n) } : p)),
      }
    }
    case 'dosi':
      return { ...s, dosi: { ...s.dosi, [a.ricetta]: Math.min(8, Math.max(1, Math.round(a.n))) } }
    case 'spesa': {
      const dentro = s.spesa.includes(a.ricetta)
      const spesa = dentro ? s.spesa.filter((x) => x !== a.ricetta) : [...s.spesa, a.ricetta]
      // Lista vuota: si riparte senza spunte.
      return { ...s, spesa, presi: spesa.length ? s.presi : [] }
    }
    case 'preso':
      return { ...s, presi: s.presi.includes(a.chiave) ? s.presi.filter((x) => x !== a.chiave) : [...s.presi, a.chiave] }
    case 'journal':
      return { ...s, journal: { ...s.journal, [a.ricetta]: a.testo } }
    case 'accetta': {
      const posto = s.postiLiberi.find((p) => p.id === a.posto)
      const c = posto && candidateLibere(s.riempiti.map((r) => r.nome))[posto.propostoA - 1]
      if (!posto || !c) return s
      return {
        ...s,
        riempiti: [{ nome: c.nome, etichetta: posto.etichetta }, ...s.riempiti],
        // La lista delle candidate è cambiata: gli altri posti ripartono dalla prima.
        postiLiberi: s.postiLiberi.filter((p) => p !== posto).map((p) => (p.propostoA ? { ...p, propostoA: 1 } : p)),
      }
    }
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

/** Lezioni del percorso ancora da chiedere: le richieste in attesa contano già. */
export const daPrenotare = (s: Stato) => PERCORSO.lezioni - PERCORSO.fatte - s.prenotazioni.length

/** L'ultima sessione a casa fatta oggi, se c'è. */
export const sessioneDiOggi = (s: Stato) => s.sessioni.findLast((x) => x.giorniFa === 0) ?? null
