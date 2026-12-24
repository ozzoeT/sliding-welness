// Testi da slidingdoorsconsulting.com/aree-percorsi/the-sliding-wellness/, letti il 24/12/2026
// (riquadri «Il tuo Pilates» e «Cosa puoi fare con AKUIS Stadia Quattro»).
// La pagina non indica prezzi né durate: qui non ce ne sono.
import { prossimiOrari } from './orari'

export interface Formula {
  id: string
  nome: string
  testo: string
}

export const PILATES = {
  titolo: 'Cinque modi di fare Pilates. Qual è il tuo?',
  chiusura: 'Ne scegli uno o li unisci in un percorso. Da quale partire lo capiamo insieme.',
  formule: [
    { id: 'matwork', nome: 'Matwork', testo: 'A corpo libero, sul tappetino.' },
    { id: 'reformer-1-1', nome: 'Reformer 1:1', testo: 'Una lezione tutta per te.' },
    { id: 'reformer-gruppo', nome: 'Reformer in piccolo gruppo', testo: 'Massimo tre persone, una per Reformer.' },
    { id: 'posturale', nome: 'Posturale', testo: 'Controllo, respiro, allineamento.' },
    { id: 'barrel-chair', nome: 'Barrel e Chair', testo: 'Mobilità, forza ed equilibrio.' },
  ] satisfies Formula[],
}

export const AKUIS = {
  id: 'akuis',
  nome: 'Performance training con AKUIS',
  testo: 'Allenare la performance con metodo.',
  voci: [
    { nome: 'Forza', testo: 'Il carico si regola in tempo reale, su di te.' },
    { nome: 'Potenza', testo: 'Movimenti veloci, sempre sotto controllo.' },
    { nome: 'Tonificazione', testo: 'Resistenza fluida e costante, dall’inizio alla fine.' },
    { nome: 'Eccentrico e isometria', testo: 'Lavori anche quando freni o tieni la posizione.' },
    { nome: 'Progressi misurati', testo: 'Forza, velocità e postura: i numeri li vedi.' },
  ],
  metodo:
    'Il metodo: capire da dove parti, scegliere il carico giusto, misurare i progressi. Il resto te lo raccontiamo nel primo incontro.',
}

export const NOMI_FORMULE: Record<string, string> = Object.fromEntries(
  [...PILATES.formule, AKUIS].map((f) => [f.id, f.nome]),
)

/** «Massimo tre persone, una per Reformer.» */
export const POSTI_GRUPPO = 3

export interface LezioneGruppo {
  id: string
  etichetta: string
  /** Persone di esempio già iscritte. */
  iscritti: string[]
}

/** Lezioni di gruppo di esempio: due sere dei prossimi giorni, una con un posto libero e una al completo. */
export function lezioniGruppo(oggi = new Date()): LezioneGruppo[] {
  const giorni = prossimiOrari(oggi)
  const sera = (i: number) => giorni[i].etichetta.replace(/, [\d:]+$/, ', 19:30')
  return [
    { id: `gruppo ${giorni[0].id.slice(0, 10)}`, etichetta: sera(0), iscritti: ['Carla', 'Elena', 'Nadia'] },
    { id: `gruppo ${giorni[2].id.slice(0, 10)}`, etichetta: sera(2), iscritti: ['Marta', 'Paolo'] },
  ]
}
