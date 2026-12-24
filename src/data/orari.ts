// Orari di esempio. Il Lab riceve su appuntamento: gli orari veri verranno dal calendario di Daniela.

const FESTIVI = ['24/12', '25/12', '26/12', '31/12', '1/1', '6/1']
const ORE = ['9:30', '13:00', '18:30', '11:00']

export interface Orario {
  /** Chiave stabile: data e ora, es. «2026-12-28 9:30». */
  id: string
  etichetta: string
}

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** I prossimi 4 giorni lavorativi, escluse domeniche e festività di fine anno. */
export function prossimiOrari(oggi = new Date()): Orario[] {
  const giorni: Date[] = []
  for (let n = 1; giorni.length < ORE.length && n < 30; n++) {
    const d = new Date(oggi.getFullYear(), oggi.getMonth(), oggi.getDate() + n)
    if (d.getDay() !== 0 && !FESTIVI.includes(`${d.getDate()}/${d.getMonth() + 1}`)) giorni.push(d)
  }
  return giorni.map((d, i) => ({
    id: `${iso(d)} ${ORE[i]}`,
    etichetta: `${d.toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'long' })}, ${ORE[i]}`,
  }))
}

export const PERCORSO = { nome: 'Reformer 1:1', lezioni: 8, fatte: 5, luogo: 'Sliding Moment Lab' }
