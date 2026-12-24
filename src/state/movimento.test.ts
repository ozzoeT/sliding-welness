import { describe, expect, it } from 'vitest'
import { daPrenotare, riduci, sessioneDiOggi, statoIniziale, type Azione } from './stato'

const esegui = (...a: Azione[]) => a.reduce(riduci, statoIniziale())
const sessione = (o: Partial<Extract<Azione, { tipo: 'salvaSessione' }>> = {}): Azione => ({
  tipo: 'salvaSessione',
  fatti: 8,
  percezione: 'giusta',
  fastidio: false,
  esercizioFastidio: null,
  ...o,
})

describe('scheda a casa', () => {
  it('la versione cambia il totale: essenziale 1 giro, completa 3', () => {
    expect(sessioneDiOggi(esegui({ tipo: 'versioneScheda', versione: 'essenziale' }, sessione({ fatti: 4 })))?.totale).toBe(4)
    expect(sessioneDiOggi(esegui({ tipo: 'versioneScheda', versione: 'completa' }, sessione({ fatti: 12 })))?.totale).toBe(12)
  })

  it('una sessione completata va nel diario e non mette in pausa', () => {
    const s = esegui(sessione())
    expect(s.casa.inPausa).toBe(false)
    expect(s.diario[0]).toMatchObject({ giorniFa: 0, testo: 'Sessione a casa con la scheda di Daniela' })
  })

  it('un fastidio mette in pausa la scheda e ricorda l’esercizio', () => {
    const s = esegui(sessione({ fatti: 1, fastidio: true, esercizioFastidio: 1, percezione: 'giusta' }))
    expect(s.casa.inPausa).toBe(true)
    expect(sessioneDiOggi(s)).toMatchObject({ fatti: 1, fastidio: true, esercizioFastidio: 1, percezione: null })
  })

  it('in pausa non si registrano altre sessioni finché Daniela non riattiva', () => {
    const inPausa = esegui(sessione({ fastidio: true }))
    expect(riduci(inPausa, sessione()).sessioni).toHaveLength(inPausa.sessioni.length)
    const riattivata = riduci(inPausa, { tipo: 'riattiva' })
    expect(riduci(riattivata, sessione()).sessioni).toHaveLength(inPausa.sessioni.length + 1)
  })
})

describe('prenotazioni', () => {
  it('nascono come richiesta e Daniela le conferma', () => {
    const s = esegui({ tipo: 'prenota', orario: 'A' })
    expect(s.prenotazioni).toEqual([{ orario: 'A', stato: 'richiesta' }])
    expect(riduci(s, { tipo: 'conferma', orario: 'A' }).prenotazioni[0].stato).toBe('confermata')
  })

  it('non si chiedono più lezioni di quelle rimaste nel percorso', () => {
    const s = esegui(...['A', 'B', 'C', 'D'].map((orario): Azione => ({ tipo: 'prenota', orario })))
    expect(s.prenotazioni.map((p) => p.orario)).toEqual(['A', 'B', 'C'])
    expect(daPrenotare(s)).toBe(0)
  })

  it('annullare libera la lezione, anche se già confermata', () => {
    const s = esegui({ tipo: 'prenota', orario: 'A' }, { tipo: 'conferma', orario: 'A' }, { tipo: 'annullaPrenotazione', orario: 'A' })
    expect(s.prenotazioni).toEqual([])
    expect(daPrenotare(s)).toBe(3)
  })
})
