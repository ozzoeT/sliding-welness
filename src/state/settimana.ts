import { DOMANDE } from '../data/checkin'
import { SETTIMANA_ESEMPIO } from '../data/persone'
import { checkInCompleto, type Stato } from './stato'

export interface Giorno {
  /** 6 = sei giorni fa, 0 = oggi. */
  giorniFa: number
  /** Indice della risposta a «Come arrivi, adesso?»; null se quel giorno non c'è check-in. */
  stato: number | null
}

/** Apertura della porta per ogni stato: più ti sentivi bene, più è aperta (larghezza delle ante, in %). */
export const ANTA_PER_STATO = [46, 36, 22, 8]

export function settimana(s: Stato): Giorno[] {
  const passati = SETTIMANA_ESEMPIO.map((stato, i) => ({ giorniFa: SETTIMANA_ESEMPIO.length - i, stato }))
  return [...passati, { giorniFa: 0, stato: checkInCompleto(s) ? s.risposte[0] : null }]
}

export interface Riepilogo {
  ritorni: number
  /** Lo stato più frequente, in minuscolo; null se non ci sono check-in. */
  piuSpesso: string | null
}

/** Conta i ritorni, mai i giorni mancati. */
export function riepilogo(giorni: Giorno[]): Riepilogo {
  const fatti = giorni.map((g) => g.stato).filter((x): x is number => x !== null)
  if (!fatti.length) return { ritorni: 0, piuSpesso: null }
  const conta = (k: number) => fatti.filter((x) => x === k).length
  // A parità vince lo stato con indice più basso, come nel prototipo.
  const top = DOMANDE[0].opzioni.map((_, i) => i).reduce((a, b) => (conta(b) > conta(a) ? b : a))
  return { ritorni: fatti.length, piuSpesso: DOMANDE[0].opzioni[top].toLowerCase() }
}

const giornoDa = (oggi: Date, giorniFa: number) => new Date(oggi.getFullYear(), oggi.getMonth(), oggi.getDate() - giorniFa)

/** «lunedì», «martedì»… */
export const nomeGiorno = (giorniFa: number, oggi = new Date()) =>
  giornoDa(oggi, giorniFa).toLocaleDateString('it-IT', { weekday: 'long' })

/** Etichetta del diario: Oggi, Ieri, poi il nome del giorno. */
export function quando(giorniFa: number, oggi = new Date()) {
  if (giorniFa === 0) return 'Oggi'
  if (giorniFa === 1) return 'Ieri'
  const n = nomeGiorno(giorniFa, oggi)
  return n[0].toUpperCase() + n.slice(1)
}
