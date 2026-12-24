import { describe, expect, it } from 'vitest'
import { riepilogo, settimana, quando, type Giorno } from './settimana'
import { riduci, statoIniziale, type Azione } from './stato'

const esegui = (...a: Azione[]) => a.reduce(riduci, statoIniziale())

describe('settimana', () => {
  it('ha sette giorni, dal più lontano a oggi', () => {
    const g = settimana(statoIniziale())
    expect(g.map((x) => x.giorniFa)).toEqual([6, 5, 4, 3, 2, 1, 0])
  })

  it('oggi resta vuoto finché il check-in non è completo', () => {
    const a = esegui({ tipo: 'rispondi', indice: 3 }, { tipo: 'rispondi', indice: 0 })
    expect(settimana(a).at(-1)!.stato).toBeNull()
    const b = riduci(a, { tipo: 'rispondi', indice: 0 })
    expect(settimana(b).at(-1)!.stato).toBe(3)
  })

  it('conta i ritorni: il check-in di oggi ne aggiunge uno', () => {
    expect(riepilogo(settimana(statoIniziale())).ritorni).toBe(5)
    const s = esegui(...[0, 0, 0].map((indice): Azione => ({ tipo: 'rispondi', indice })))
    expect(riepilogo(settimana(s)).ritorni).toBe(6)
  })
})

describe('riepilogo', () => {
  const g = (...stati: (number | null)[]): Giorno[] => stati.map((stato, i) => ({ giorniFa: i, stato }))

  it('indica lo stato più frequente', () => {
    expect(riepilogo(g(2, 1, null, 0, 2, 2, null)).piuSpesso).toBe('in equilibrio')
  })

  it('a parità sceglie il primo stato della lista', () => {
    expect(riepilogo(g(3, 1, 3, 1)).piuSpesso).toBe('in tensione')
  })

  it('una settimana vuota non è un fallimento: zero ritorni, nessuno stato', () => {
    expect(riepilogo(g(null, null))).toEqual({ ritorni: 0, piuSpesso: null })
  })
})

it('etichette del diario', () => {
  const vigilia = new Date(2026, 11, 24) // giovedì
  expect(quando(0, vigilia)).toBe('Oggi')
  expect(quando(1, vigilia)).toBe('Ieri')
  expect(quando(3, vigilia)).toBe('Lunedì')
})
