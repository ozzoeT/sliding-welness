import { describe, expect, it } from 'vitest'
import { ALLESTIMENTI, ATTIVITA, giorniLab, SALE } from '../data/combo'
import { comboIniziale, prezzoSala, riepilogoCombo } from './combo'
import { riduci, statoIniziale, type Azione, type Stato } from './stato'

const fa = (s: Stato, ...az: Azione[]) => az.reduce(riduci, s)
const giorno = giorniLab()[0]
const sala: Azione = { tipo: 'combo', campi: { sala: 'sp3', giorno } }
const benessere: Azione[] = [
  { tipo: 'comboAttivita', attivita: 'reformer' },
  { tipo: 'combo', campi: { momento: 'dopo', doccia: true } },
]

describe('Work & Wellness', () => {
  it('i prezzi sono quelli del listino pubblicato', () => {
    const p = (id: string, allestimento: string) => ([1, 4, 8] as const).map((durata) => prezzoSala({ sala: id, durata, allestimento }))
    expect(p('sp3', 'base')).toEqual([55, 190, 340])
    expect(p('sp5', 'business')).toEqual([65, 220, 390])
    expect(p('sp3', 'premium')).toEqual([75, 250, 440])
    expect(p('sp4', 'base')).toEqual([65, 220, 390])
    expect(p('sp6', 'business')).toEqual([75, 250, 440])
    expect(p('sp4', 'premium')).toEqual([85, 280, 490])
    expect(p('sp4', 'experience')).toEqual([null, null, null])
    expect(SALE).toHaveLength(4)
    expect(ALLESTIMENTI).toHaveLength(4)
  })

  it('le attività non hanno cifre', () => {
    expect(JSON.stringify(ATTIVITA)).not.toMatch(/€|\d/)
  })

  it('non parte se manca la sala, il giorno, l’attività o il momento', () => {
    const invia: Azione = { tipo: 'comboInvia' }
    expect(fa(statoIniziale(), invia).combo.stato).toBeNull()
    expect(fa(statoIniziale(), sala, invia).combo.stato).toBeNull()
    expect(fa(statoIniziale(), ...benessere, invia).combo.stato).toBeNull()
    expect(fa(statoIniziale(), sala, benessere[0], invia).combo.stato).toBeNull()
    expect(fa(statoIniziale(), sala, ...benessere, { tipo: 'combo', campi: { giorno: '2020-01-01' } }, invia).combo.stato).toBeNull()
    expect(fa(statoIniziale(), sala, ...benessere, invia).combo.stato).toBe('richiesta')
  })

  it('il riepilogo tiene insieme sala, attività e doccia', () => {
    const s = fa(statoIniziale(), sala, ...benessere)
    expect(riepilogoCombo(s.combo)).toMatchObject({
      sala: 'Responsabilità, Business Room SP3',
      prezzo: '55 € + IVA',
      attivita: ['Pilates Reformer'],
      momento: 'Dopo il lavoro',
      doccia: true,
    })
    expect(riepilogoCombo(comboIniziale())).toBeNull()
  })

  it('una richiesta inviata non cambia; annullando le scelte restano', () => {
    let s = fa(statoIniziale(), sala, ...benessere, { tipo: 'comboInvia' })
    s = fa(s, { tipo: 'combo', campi: { sala: 'sp4' } }, { tipo: 'comboAttivita', attivita: 'matwork' })
    expect(s.combo).toMatchObject({ sala: 'sp3', attivita: ['reformer'] })
    s = fa(s, { tipo: 'comboConferma' })
    expect(s.combo.stato).toBe('confermata')
    s = fa(s, { tipo: 'comboAnnulla' })
    expect(s.combo).toMatchObject({ stato: null, sala: 'sp3', doccia: true })
    expect(fa(s, { tipo: 'comboConferma' }).combo.stato).toBeNull()
  })
})
