// Testi e listino da slidingdoorsconsulting.com/sliding-moment-lab/, letti il 24/12/2026.
// Il listino pubblica solo le sale, + IVA. Attività e doccia non hanno un prezzo: restano «su richiesta».
import { prossimiOrari } from './orari'

export type Durata = 1 | 4 | 8
export type Tipo = 'business' | 'executive'

export const DURATE: Durata[] = [1, 4, 8]

export interface Sala {
  id: string
  nome: string
  tipo: Tipo
  stanza: string
  persone: string
}

export const SALE: Sala[] = [
  { id: 'sp3', nome: 'Responsabilità', tipo: 'business', stanza: 'Business Room SP3', persone: '5–7 persone' },
  { id: 'sp5', nome: 'Consapevolezza', tipo: 'business', stanza: 'Business Room SP5', persone: '5–7 persone' },
  { id: 'sp4', nome: 'Fiducia', tipo: 'executive', stanza: 'Executive Room SP4', persone: 'fino a 10 persone' },
  { id: 'sp6', nome: 'Coraggio', tipo: 'executive', stanza: 'Executive Room SP6', persone: 'fino a 10 persone' },
]

export interface Allestimento {
  id: string
  nome: string
  testo: string
  /** Euro + IVA per 1, 4 e 8 ore. null: su preventivo. */
  prezzi: Record<Tipo, Record<Durata, number>> | null
}

export const ALLESTIMENTI: Allestimento[] = [
  {
    id: 'base',
    nome: 'Base',
    testo: 'Schermo Samsung 43” 4K e flipchart.',
    prezzi: { business: { 1: 55, 4: 190, 8: 340 }, executive: { 1: 65, 4: 220, 8: 390 } },
  },
  {
    id: 'business',
    nome: 'Business',
    testo: 'Tutto il Base, in più la lavagna magnetica girevole.',
    prezzi: { business: { 1: 65, 4: 220, 8: 390 }, executive: { 1: 75, 4: 250, 8: 440 } },
  },
  {
    id: 'premium',
    nome: 'Premium',
    testo: 'Tutto il Business, in più il monitor LG StandByMe 2.',
    prezzi: { business: { 1: 75, 4: 250, 8: 440 }, executive: { 1: 85, 4: 280, 8: 490 } },
  },
  {
    id: 'experience',
    nome: 'Sliding Experience',
    testo: 'Tutto il Premium, in più lavagna interattiva, coffee corner in sala e videoregistrazione.',
    prezzi: null,
  },
]

export const ATTIVITA = [
  { id: 'reformer', nome: 'Pilates Reformer', testo: 'Lezione individuale sul Reformer, costruita sul tuo corpo e sui tuoi obiettivi.' },
  { id: 'matwork', nome: 'Pilates Matwork', testo: 'Lezione individuale a corpo libero, per postura, controllo e respirazione.' },
  { id: 'akuis', nome: 'Performance training con AKUIS', testo: 'Allenamento orientato alla performance e alla qualità del movimento.' },
  { id: 'chair-barrel', nome: 'Combo Chair / Barrel', testo: 'Lavoro su forza, mobilità ed equilibrio con attrezzi dedicati.' },
  { id: 'alimentare', nome: 'Educazione alimentare', testo: 'Un percorso per conoscere meglio le tue abitudini e costruirne di più sostenibili.' },
]

export const MOMENTI = [
  { id: 'prima', nome: 'Prima del lavoro' },
  { id: 'durante', nome: 'Durante la giornata' },
  { id: 'dopo', nome: 'Dopo il lavoro' },
]

/** «2026-12-28» → «lunedì 28 dicembre». */
export function nomeGiornoLab(id: string) {
  const [a, m, g] = id.split('-').map(Number)
  return new Date(a, m - 1, g).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })
}

/** Giorni di esempio, gli stessi delle lezioni. */
export const giorniLab = (oggi = new Date()) => prossimiOrari(oggi).map((o) => o.id.slice(0, 10))
