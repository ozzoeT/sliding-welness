import { describe, expect, it } from 'vitest'
import { condivisoConDaniela, gestoDelGiorno, riduci, statoIniziale, type Azione, type Stato } from './stato'

const esegui = (...azioni: Azione[]): Stato => azioni.reduce(riduci, statoIniziale())
const rispondi = (indice: number): Azione => ({ tipo: 'rispondi', indice })

describe('check-in', () => {
  it('dopo tre risposte mostra il gesto scelto da bisogno e tempo', () => {
    const s = esegui(rispondi(2), rispondi(1), rispondi(0))
    expect(gestoDelGiorno(s)?.titolo).toBe('Quattro respiri')
  })

  it('ignora risposte oltre la terza o fuori dalle opzioni', () => {
    // 9 non esiste; la terza domanda ha solo 3 opzioni, quindi 3 è scartata; l'ultima è di troppo.
    const s = esegui(rispondi(9), rispondi(0), rispondi(0), rispondi(3), rispondi(2), rispondi(1))
    expect(s.risposte).toEqual([0, 0, 2])
  })

  it('torna indietro solo durante le domande', () => {
    expect(esegui(rispondi(0), { tipo: 'indietro' }).risposte).toEqual([])
    expect(esegui(rispondi(0), rispondi(0), rispondi(0), { tipo: 'indietro' }).risposte).toHaveLength(3)
  })

  it('segna il gesto nel diario una volta sola', () => {
    const s = esegui(rispondi(0), rispondi(0), rispondi(0), { tipo: 'fatto' }, { tipo: 'fatto' })
    expect(s.diario.filter((v) => v.giorniFa === 0)).toEqual([{ giorniFa: 0, testo: 'Sciogli le spalle', tipo: 'gesto' }])
  })

  it('rifare il check-in toglie il gesto di oggi dal diario', () => {
    const prima = statoIniziale().diario
    const s = esegui(rispondi(0), rispondi(0), rispondi(0), { tipo: 'fatto' }, { tipo: 'rifai' })
    expect(s.diario).toEqual(prima)
    expect(s.risposte).toEqual([])
  })
})

describe('condivisione con Daniela', () => {
  it('Daniela non vede nulla finché la persona non condivide', () => {
    const fatto = esegui(rispondi(1), rispondi(1), rispondi(0), { tipo: 'fatto' })
    expect(condivisoConDaniela(fatto)).toBeNull()
    expect(condivisoConDaniela(riduci(fatto, { tipo: 'condividi' }))).toEqual({
      stato: 'in tensione',
      bisogno: 'rallentare',
      gesto: 'Quattro respiri',
    })
  })

  it('non si può condividere un gesto non fatto', () => {
    const s = esegui(rispondi(0), rispondi(0), rispondi(0), { tipo: 'condividi' })
    expect(s.condiviso).toBe(false)
  })

  it('annullare la condivisione la toglie a Daniela', () => {
    const s = esegui(rispondi(0), rispondi(0), rispondi(0), { tipo: 'fatto' }, { tipo: 'condividi' }, { tipo: 'condividi' })
    expect(condivisoConDaniela(s)).toBeNull()
  })
})

it('ricominciare la demo mantiene stile e vista', () => {
  const s = esegui({ tipo: 'stile', stile: 'c' }, rispondi(0), { tipo: 'ricomincia' })
  expect(s.stile).toBe('c')
  expect(s.risposte).toEqual([])
})
