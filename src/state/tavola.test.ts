import { describe, expect, it } from 'vitest'
import { RICETTE } from '../data/ricette'
import { listaSpesa, numero, quantita, testoSpesa } from './tavola'
import { riduci, statoIniziale } from './stato'

const r = (id: string) => RICETTE.find((x) => x.id === id)!
const ing = (id: string, nome: string) => r(id).ingredienti.find((i) => i.nome.startsWith(nome))!

describe('quantità', () => {
  it('pezzi in mezzi e quarti, grammi tondi', () => {
    expect(numero(0.5, 'cipolla')).toBe('½')
    expect(numero(1.5, 'cipolla')).toBe('1½')
    expect(numero(212, 'g')).toBe('210')
    expect(numero(52.5, 'g')).toBe('55')
    expect(numero(7, 'g')).toBe('7')
  })

  it('la zuppa è per 2: per 1 persona dimezza, per 3 moltiplica', () => {
    const z = r('zuppa')
    expect(quantita(ing('zuppa', 'Cipolla'), 1, z.base)).toBe('¼ cipolla')
    expect(quantita(ing('zuppa', 'Carota'), 3, z.base)).toBe('1½ carote')
    expect(quantita(ing('zuppa', 'Lenticchie'), 3, z.base)).toBe('240 g')
    expect(quantita(ing('zuppa', 'Acqua'), 4, z.base)).toBe('1200–1400 ml')
  })

  it('«a piacere» resta tale con qualunque dose', () => {
    expect(quantita(ing('burger', 'Rosmarino'), 5, 1)).toBe('A piacere')
  })

  it('il plurale segue la quantità', () => {
    expect(quantita(ing('burger', 'Parmigiano'), 1, 1)).toBe('1 cucchiaino raso')
    expect(quantita(ing('burger', 'Parmigiano'), 3, 1)).toBe('3 cucchiaini rasi')
  })
})

describe('lista della spesa', () => {
  it('divide per reparto e salta ciò che non si compra', () => {
    const l = listaSpesa(['spaghetti'], {})
    expect(l.map((x) => x.reparto)).toContain('Ortofrutta')
    expect(l.flatMap((x) => x.voci).some((v) => v.nome.includes('Acqua di cottura'))).toBe(false)
  })

  it('somma lo stesso prodotto tra due ricette', () => {
    const l = listaSpesa(['spaghetti', 'zuppa'], { spaghetti: 2 })
    const olio = l.flatMap((x) => x.voci).find((v) => v.nome === 'Olio extravergine d’oliva')!
    expect(olio.quantita).toBe('20 g + 1 cucchiaio')
  })

  it('una quantità vince su «a piacere» per la stessa voce', () => {
    const cipolla = listaSpesa(['burger', 'zuppa'], {}).flatMap((x) => x.voci).find((v) => v.nome === 'Cipolla')!
    expect(cipolla.quantita).toBe('½ cipolla')
  })

  it('il testo da inviare contiene solo ciò che manca', () => {
    const l = listaSpesa(['burger'], {})
    const ceci = l.flatMap((x) => x.voci).find((v) => v.nome === 'Ceci già lessati')!
    expect(testoSpesa(l, [])).toContain('Ceci già lessati: 120 g')
    expect(testoSpesa(l, [ceci.chiave])).not.toContain('Ceci')
  })

  it('le dosi restano fra 1 e 8; svuotare la spesa toglie le spunte', () => {
    let s = riduci(statoIniziale(), { tipo: 'dosi', ricetta: 'burger', n: 12 })
    expect(s.dosi.burger).toBe(8)
    s = riduci(s, { tipo: 'spesa', ricetta: 'burger' })
    s = riduci(s, { tipo: 'preso', chiave: 'x' })
    s = riduci(s, { tipo: 'spesa', ricetta: 'burger' })
    expect(s.presi).toEqual([])
  })
})

it('nessuna ricetta contiene valori nutrizionali', () => {
  expect(JSON.stringify(RICETTE)).not.toMatch(/kcal|calori|proteine:|carboidrati:|grassi:/i)
})
