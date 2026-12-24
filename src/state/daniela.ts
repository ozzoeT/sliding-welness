import { ESERCIZI } from '../data/esercizi'
import type { SessioneCasa } from '../data/persone'
import { condivisoConDaniela, sessioneDiOggi, type Stato } from './stato'

/** Le righe da leggere prima della lezione. Il check-in compare solo se Giulia l'ha condiviso. */
export function riepilogoLezione(s: Stato): string[] {
  const c = condivisoConDaniela(s)
  const h = sessioneDiOggi(s)
  const righe = [c ? `Oggi si sente ${c.stato} e ha bisogno di ${c.bisogno}. Ha fatto «${c.gesto}».` : 'Oggi non ha condiviso il check-in.']
  if (!h) return [...righe, 'Non ha ancora fatto la scheda a casa.', 'Chiedile se ha trovato il tempo.']
  righe.push(`A casa: versione ${h.versione}, ${h.fatti} esercizi su ${h.totale}${h.percezione ? `, sessione ${h.percezione}` : ''}.`)
  if (h.fastidio)
    righe.push(
      `Ha segnalato un fastidio${h.esercizioFastidio !== null ? ` in «${ESERCIZI[h.esercizioFastidio].nome}»` : ''}: parti da lì. La scheda è in pausa.`,
    )
  else if (h.percezione === 'faticosa') righe.push('Valuta una scheda più corta.')
  else if (h.percezione === 'leggera') righe.push('Puoi aggiungere un esercizio.')
  else righe.push('Il carico va bene, puoi mantenerlo.')
  return righe
}

/** Quante volte ogni esercizio ha dato fastidio. */
export function fastidiPerEsercizio(sessioni: SessioneCasa[]): Map<number, number> {
  const m = new Map<number, number>()
  for (const x of sessioni) if (x.fastidio && x.esercizioFastidio !== null) m.set(x.esercizioFastidio, (m.get(x.esercizioFastidio) ?? 0) + 1)
  return m
}

/** Esercizi della scheda che hanno dato fastidio almeno due volte: da proporre di togliere. */
export function daRivedere(sessioni: SessioneCasa[], scheda: number[]): { esercizio: number; volte: number }[] {
  return [...fastidiPerEsercizio(sessioni)]
    .filter(([e, n]) => n >= 2 && scheda.includes(e))
    .map(([esercizio, volte]) => ({ esercizio, volte }))
}

export const dataBreve = (giorniFa: number, oggi = new Date()) =>
  giorniFa === 0
    ? 'oggi'
    : new Date(oggi.getFullYear(), oggi.getMonth(), oggi.getDate() - giorniFa).toLocaleDateString('it-IT', {
        day: 'numeric',
        month: 'short',
      })

/** Richieste di Giulia a cui Daniela deve rispondere. */
export const richiesteInAttesa = (s: Stato) =>
  s.prenotazioni.filter((p) => p.stato === 'richiesta').length +
  Number(s.combo.stato === 'richiesta') +
  s.gruppo.length +
  s.formule.length +
  Number(s.sessione0)

/** Perché guardare Giulia per prima, dalla cosa più urgente. */
export function avvisoGiulia(s: Stato): string | undefined {
  if (s.casa.inPausa) return 'Fastidio segnalato, scheda in pausa'
  const n = richiesteInAttesa(s)
  if (n) return n === 1 ? '1 richiesta da confermare' : `${n} richieste da confermare`
  const f = s.sessioni.slice(-8).filter((x) => x.fastidio).length
  if (f) return f === 1 ? '1 fastidio nelle sessioni a casa' : `${f} fastidi nelle sessioni a casa`
}
