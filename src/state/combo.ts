import { ALLESTIMENTI, ATTIVITA, giorniLab, MOMENTI, nomeGiornoLab, SALE, type Durata } from '../data/combo'

export interface Combo {
  sala: string | null
  durata: Durata
  allestimento: string
  giorno: string | null
  attivita: string[]
  momento: string | null
  doccia: boolean
  /** null: ancora sul telefono, nessuno la vede. */
  stato: null | 'richiesta' | 'confermata'
}

export const comboIniziale = (): Combo => ({
  sala: null,
  durata: 1,
  allestimento: 'base',
  giorno: null,
  attivita: [],
  momento: null,
  doccia: false,
  stato: null,
})

export type CampiSala = Partial<Pick<Combo, 'sala' | 'durata' | 'allestimento' | 'giorno'>>
export type CampiBenessere = Partial<Pick<Combo, 'momento' | 'doccia'>>

export const salaPronta = (c: Combo, oggi = new Date()) =>
  SALE.some((x) => x.id === c.sala) && c.giorno !== null && giorniLab(oggi).includes(c.giorno)

export const benesserePronto = (c: Combo) => c.attivita.length > 0 && c.momento !== null

export const comboPronta = (c: Combo, oggi = new Date()) => salaPronta(c, oggi) && benesserePronto(c)

/** Prezzo della sola sala, + IVA. null: su preventivo, o sala non scelta. */
export function prezzoSala(c: Pick<Combo, 'sala' | 'durata' | 'allestimento'>): number | null {
  const sala = SALE.find((x) => x.id === c.sala)
  const prezzi = ALLESTIMENTI.find((x) => x.id === c.allestimento)?.prezzi
  return sala && prezzi ? prezzi[sala.tipo][c.durata] : null
}

export const ore = (d: Durata) => (d === 1 ? '1 ora' : `${d} ore`)

export function riepilogoCombo(c: Combo) {
  const sala = SALE.find((x) => x.id === c.sala)
  if (!sala || !c.giorno || !benesserePronto(c)) return null
  const prezzo = prezzoSala(c)
  return {
    giorno: nomeGiornoLab(c.giorno),
    sala: `${sala.nome}, ${sala.stanza}`,
    dettagli: `${ore(c.durata)}, allestimento ${ALLESTIMENTI.find((x) => x.id === c.allestimento)!.nome}, ${sala.persone}`,
    prezzo: prezzo === null ? 'Su preventivo' : `${prezzo} € + IVA`,
    attivita: ATTIVITA.filter((x) => c.attivita.includes(x.id)).map((x) => x.nome),
    momento: MOMENTI.find((x) => x.id === c.momento)!.nome,
    doccia: c.doccia,
  }
}
