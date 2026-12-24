import { CANDIDATE, type Candidata } from '../data/persone'

/**
 * Ordine in cui proporre un posto libero:
 * prima chi ha lezioni in scadenza (la più vicina prima), poi chi ha lezioni da usare
 * e manca da più tempo, infine chi ha finito il percorso.
 */
export function ordinaCandidate(lista: Candidata[]): Candidata[] {
  const scade = (c: Candidata) => c.scadeTraGiorni ?? Infinity
  return [...lista].sort(
    (a, b) => scade(a) - scade(b) || Number(b.lezioni > 0) - Number(a.lezioni > 0) || b.assenteDa - a.assenteDa,
  )
}

/** Candidate ancora libere: chi ha già preso un posto esce dalla lista. */
export const candidateLibere = (presi: string[]) => ordinaCandidate(CANDIDATE.filter((c) => !presi.includes(c.nome)))
