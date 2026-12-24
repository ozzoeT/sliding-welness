import { describe, expect, it } from 'vitest'
import { AKUIS, lezioniGruppo, PILATES, POSTI_GRUPPO } from '../data/formule'
import { postiOccupati, riduci, statoIniziale } from './stato'

describe('formule', () => {
  it('cinque formule di Pilates più AKUIS, senza prezzi né durate', () => {
    expect(PILATES.formule.map((f) => f.nome)).toEqual(['Matwork', 'Reformer 1:1', 'Reformer in piccolo gruppo', 'Posturale', 'Barrel e Chair'])
    expect(JSON.stringify([PILATES, AKUIS])).not.toMatch(/€|\d+\s?(min|minuti|euro)\b/i)
  })

  it('il gruppo si blocca a 3 posti', () => {
    const [piena, libera] = lezioniGruppo()
    expect(piena.iscritti).toHaveLength(POSTI_GRUPPO)
    const s = riduci(statoIniziale(), { tipo: 'gruppo', lezione: piena.id })
    expect(s.gruppo).toEqual([])
    expect(postiOccupati(s, libera)).toBe(2)
  })

  it('un posto libero si chiede e si lascia', () => {
    const libera = lezioniGruppo()[1]
    let s = riduci(statoIniziale(), { tipo: 'gruppo', lezione: libera.id })
    expect(postiOccupati(s, libera)).toBe(3)
    s = riduci(s, { tipo: 'gruppo', lezione: libera.id })
    expect(s.gruppo).toEqual([])
  })

  it('le richieste di informazioni si attivano e si annullano; formule sconosciute ignorate', () => {
    let s = riduci(statoIniziale(), { tipo: 'chiediFormula', formula: 'matwork' })
    s = riduci(s, { tipo: 'chiediFormula', formula: 'zumba' })
    expect(s.formule).toEqual(['matwork'])
    s = riduci(s, { tipo: 'chiediFormula', formula: 'matwork' })
    expect(s.formule).toEqual([])
  })
})
