import { describe, expect, it } from 'vitest'
import { AREE } from '../data/bussola'
import { bussolaPerDaniela, riduci, sintesiBussola, statoIniziale, type Azione, type Stato } from './stato'

const fa = (s: Stato, ...az: Azione[]) => az.reduce(riduci, s)

describe('bussola', () => {
  it('le aree hanno 8 elementi e tre parole chiave', () => {
    expect(AREE).toHaveLength(4)
    for (const a of AREE) {
      expect(a.elementi).toHaveLength(8)
      expect(a.paroleChiave).toHaveLength(3)
    }
  })

  it('all’inizio è chiusa, si apre su invito; non si arriva alla sintesi senza tre elementi', () => {
    let s = statoIniziale()
    expect(s.bussola.aperta).toBe(false)
    s = fa(s, { tipo: 'bussolaApri' })
    expect(s.bussola.aperta).toBe(true)
    s = fa(s, { tipo: 'bussolaPasso', passo: 2 })
    expect(s.bussola.passo).toBe(0)
    s = fa(s, { tipo: 'bussolaArea', area: 1 }, { tipo: 'bussolaPasso', passo: 2 }, { tipo: 'bussolaElemento', elemento: 0 })
    s = fa(s, { tipo: 'bussolaPasso', passo: 3 })
    expect(s.bussola.passo).toBe(2)
    expect(sintesiBussola(s)).toBeNull()
  })

  it('al quarto elemento non succede nulla; togliere libera un posto', () => {
    let s = fa(statoIniziale(), { tipo: 'bussolaArea', area: 0 })
    for (const e of [0, 1, 2, 3]) s = riduci(s, { tipo: 'bussolaElemento', elemento: e })
    expect(s.bussola.elementi).toEqual([0, 1, 2])
    s = fa(s, { tipo: 'bussolaElemento', elemento: 1 }, { tipo: 'bussolaElemento', elemento: 3 })
    expect(s.bussola.elementi).toEqual([0, 2, 3])
  })

  it('cambiare area azzera gli elementi', () => {
    const s = fa(statoIniziale(), { tipo: 'bussolaArea', area: 0 }, { tipo: 'bussolaElemento', elemento: 4 }, { tipo: 'bussolaArea', area: 2 })
    expect(s.bussola.elementi).toEqual([])
  })

  it('Daniela vede la sintesi solo con la Sessione 0; ricominciare la ritira', () => {
    let s = fa(
      statoIniziale(),
      { tipo: 'bussolaArea', area: 2 },
      { tipo: 'bussolaElemento', elemento: 0 },
      { tipo: 'bussolaElemento', elemento: 1 },
      { tipo: 'bussolaElemento', elemento: 7 },
      { tipo: 'bussolaPasso', passo: 3 },
      { tipo: 'bussolaObiettivo', testo: '  Dormire meglio  ' },
    )
    expect(sintesiBussola(s)).toMatchObject({ titolo: 'Abitudini che reggono', elementi: ['sonno disordinato', 'energia altalenante', 'voglio un piano realistico'], obiettivo: 'Dormire meglio' })
    expect(bussolaPerDaniela(s)).toBeNull()
    s = riduci(s, { tipo: 'sessione0' })
    expect(bussolaPerDaniela(s)?.area).toBe('Wellbeing - abitudini & energia')
    s = riduci(s, { tipo: 'bussolaRicomincia' })
    expect(s.sessione0).toBe(false)
    expect(bussolaPerDaniela(s)).toBeNull()
  })
})
