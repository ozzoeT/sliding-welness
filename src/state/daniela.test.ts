import { describe, expect, it } from 'vitest'
import { CANDIDATE } from '../data/persone'
import { daRivedere, riepilogoLezione } from './daniela'
import { ordinaCandidate } from './posti'
import { riduci, statoIniziale, type Azione } from './stato'

const esegui = (...a: Azione[]) => a.reduce(riduci, statoIniziale())

describe('posti liberi', () => {
  it('prima chi ha lezioni in scadenza, poi chi ha lezioni e manca da più tempo, poi chi ha finito', () => {
    expect(ordinaCandidate(CANDIDATE).map((c) => c.nome)).toEqual(['Carla', 'Marta', 'Paolo'])
  })

  it('con la proposta automatica il posto parte già dalla prima persona', () => {
    expect(statoIniziale().postiLiberi[0].propostoA).toBe(1)
  })

  it('passa alla persona successiva, senza superare la fine della lista', () => {
    const s = esegui(...Array(5).fill({ tipo: 'proponi', posto: 'oggi-16' }))
    expect(s.postiLiberi[0].propostoA).toBe(3)
  })

  it('il sì riempie il posto con la persona a cui è stato proposto', () => {
    const s = esegui({ tipo: 'proponi', posto: 'oggi-16' }, { tipo: 'accetta', posto: 'oggi-16' })
    expect(s.riempiti).toEqual([{ nome: 'Marta', etichetta: 'oggi alle 16:00' }])
    expect(s.postiLiberi).toEqual([])
  })

  it('annullare una lezione confermata libera il posto; una richiesta no', () => {
    const richiesta = esegui({ tipo: 'prenota', orario: 'X' }, { tipo: 'annullaPrenotazione', orario: 'X', etichetta: 'lun, 9:30' })
    expect(richiesta.postiLiberi).toHaveLength(1)
    const confermata = esegui(
      { tipo: 'prenota', orario: 'X' },
      { tipo: 'conferma', orario: 'X' },
      { tipo: 'annullaPrenotazione', orario: 'X', etichetta: 'lun, 9:30' },
    )
    expect(confermata.postiLiberi[0]).toEqual({ id: 'X', etichetta: 'lun, 9:30', propostoA: 1 })
  })

  it('chi ha già preso un posto non riceve altre proposte', () => {
    const s = esegui(
      { tipo: 'accetta', posto: 'oggi-16' },
      { tipo: 'prenota', orario: 'X' },
      { tipo: 'conferma', orario: 'X' },
      { tipo: 'annullaPrenotazione', orario: 'X', etichetta: 'lun, 9:30' },
      { tipo: 'accetta', posto: 'X' },
    )
    expect(s.riempiti.map((r) => r.nome)).toEqual(['Marta', 'Carla'])
  })

  it('senza proposta automatica Daniela propone a mano', () => {
    const s = esegui({ tipo: 'autoProposta' })
    expect(s.autoProposta).toBe(false)
    const libero = esegui(
      { tipo: 'autoProposta' },
      { tipo: 'prenota', orario: 'X' },
      { tipo: 'conferma', orario: 'X' },
      { tipo: 'annullaPrenotazione', orario: 'X', etichetta: 'lun, 9:30' },
    )
    expect(libero.postiLiberi[0].propostoA).toBe(0)
    expect(riduci(libero, { tipo: 'autoProposta' }).postiLiberi[0].propostoA).toBe(1)
  })
})

describe('scheda e messaggi', () => {
  it('il ponte, con due fastidi negli esempi, va rivisto', () => {
    expect(daRivedere(statoIniziale().sessioni, [0, 1, 2])).toEqual([{ esercizio: 1, volte: 2 }])
    expect(daRivedere(statoIniziale().sessioni, [0, 2])).toEqual([])
  })

  it('una scheda nuova arriva come nuova e riattiva quella in pausa', () => {
    const s = esegui(
      { tipo: 'salvaSessione', fatti: 1, percezione: null, fastidio: true, esercizioFastidio: 1 },
      { tipo: 'inviaScheda', esercizi: [0, 2, 5] },
    )
    expect(s.casa).toEqual({ esercizi: [0, 2, 5], nuova: true, inPausa: false })
  })

  it('una scheda vuota o un messaggio vuoto non partono', () => {
    const s0 = statoIniziale()
    expect(riduci(s0, { tipo: 'inviaScheda', esercizi: [] })).toBe(s0)
    expect(riduci(s0, { tipo: 'inviaMessaggio', testo: '   ' })).toBe(s0)
    expect(riduci(s0, { tipo: 'inviaMessaggio', testo: ' Ci vediamo giovedì ' }).messaggio).toBe('Ci vediamo giovedì')
  })

  it('il riepilogo non mostra il check-in se non è condiviso', () => {
    const s = esegui(...[1, 1, 0].map((indice): Azione => ({ tipo: 'rispondi', indice })), { tipo: 'fatto' })
    expect(riepilogoLezione(s)[0]).toBe('Oggi non ha condiviso il check-in.')
  })
})
