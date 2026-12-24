import { RICETTE, type Ingrediente, type Ricetta } from '../data/ricette'

const FRAZIONI: Record<number, string> = { 0.25: '¼', 0.5: '½', 0.75: '¾' }

/** Numero leggibile in cucina: mezzi e quarti per i pezzi, cifre tonde per grammi e millilitri. */
export function numero(x: number, u?: string): string {
  if (u === 'g' || u === 'ml') {
    const passo = x >= 100 ? 10 : x >= 20 ? 5 : 1
    return String(Math.round(x / passo) * passo)
  }
  const q = Math.round(x * 4) / 4
  const intero = Math.floor(q)
  const resto = FRAZIONI[q - intero] ?? ''
  return intero ? `${intero}${resto}` : resto || '¼'
}

/** Quantità di un ingrediente per le dosi scelte. */
export function quantita(i: Ingrediente, dosi: number, base: number): string {
  if (i.q === null || !i.u) return i.testo ?? ''
  const f = dosi / base
  const [sing, plur] = i.u
  if (Array.isArray(i.q)) return `${numero(i.q[0] * f, sing)}–${numero(i.q[1] * f, sing)} ${plur}`
  const v = i.q * f
  return `${numero(v, sing)} ${v > 1 ? plur : sing}`
}

export const dose = (r: Ricetta, n: number) => `${n} ${n === 1 ? r.dose[0] : r.dose[1]}`

export interface VoceSpesa {
  chiave: string
  nome: string
  quantita: string
  dove: string[]
}

/** Lista della spesa per reparto: somma le stesse cose tra ricette diverse. */
export function listaSpesa(ricette: string[], dosi: Record<string, number>): { reparto: string; voci: VoceSpesa[] }[] {
  type Acc = { nome: string; reparto: string; numeri: Map<string, [number, number, string]>; testi: Set<string>; dove: Set<string> }
  const voci = new Map<string, Acc>()
  for (const id of ricette) {
    const r = RICETTE.find((x) => x.id === id)
    if (!r) continue
    const f = (dosi[id] ?? r.base) / r.base
    for (const i of r.ingredienti) {
      if (!i.reparto) continue
      const nome = i.perSpesa ?? i.nome
      const chiave = `${i.reparto}|${nome}`
      const a = voci.get(chiave) ?? { nome, reparto: i.reparto, numeri: new Map(), testi: new Set(), dove: new Set() }
      if (i.dove) a.dove.add(i.dove)
      if (i.q !== null && i.u) {
        const [lo, hi] = Array.isArray(i.q) ? i.q : [i.q, i.q]
        const prima = a.numeri.get(i.u[0]) ?? [0, 0, i.u[1]]
        a.numeri.set(i.u[0], [prima[0] + lo * f, prima[1] + hi * f, i.u[1]])
      } else if (i.testo) a.testi.add(i.testo.toLowerCase())
      voci.set(chiave, a)
    }
  }
  const perReparto = new Map<string, VoceSpesa[]>()
  for (const [chiave, a] of voci) {
    // Se c'è una quantità, «a piacere» non aggiunge nulla.
    const parti = [...a.numeri].map(([sing, [lo, hi, plur]]) =>
      lo === hi ? `${numero(lo, sing)} ${lo > 1 ? plur : sing}` : `${numero(lo, sing)}–${numero(hi, sing)} ${plur}`,
    )
    const quantita = parti.length ? parti.join(' + ') : [...a.testi].join(', ')
    const lista = perReparto.get(a.reparto) ?? []
    lista.push({ chiave, nome: a.nome, quantita, dove: [...a.dove] })
    perReparto.set(a.reparto, lista)
  }
  return [...perReparto].map(([reparto, voci]) => ({ reparto, voci }))
}

/** Testo da copiare o mandare su WhatsApp: solo ciò che manca. */
export function testoSpesa(reparti: ReturnType<typeof listaSpesa>, presi: string[]): string {
  const righe: string[] = ['Lista della spesa · The Wellness Table']
  for (const r of reparti) {
    const mancano = r.voci.filter((v) => !presi.includes(v.chiave))
    if (!mancano.length) continue
    righe.push('', r.reparto.toUpperCase())
    for (const v of mancano) righe.push(`- ${v.nome}: ${v.quantita}${v.dove.length ? ` (${v.dove.join('; ')})` : ''}`)
  }
  return righe.join('\n')
}
