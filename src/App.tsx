import { Popover } from '@base-ui/react/popover'
import { useLayoutEffect, useState } from 'react'
import { richiesteInAttesa } from './state/daniela'
import type { Stile } from './state/stato'
import { useStore } from './state/store'
import { Telefono } from './features/Telefono'
import { Studio } from './features/daniela/Studio'

const STILI: { id: Stile; nome: string; campione: string }[] = [
  { id: 'a', nome: 'Pietra e bronzo', campione: 'linear-gradient(90deg,#e4e6e3 33%,#1f3a33 33% 66%,#a98852 66%)' },
  { id: 'b', nome: 'Notte in spa', campione: 'linear-gradient(90deg,#0c1311 33%,#2b423b 33% 66%,#d8bd8a 66%)' },
  { id: 'c', nome: 'Perla e vino', campione: 'linear-gradient(90deg,#e6e3e8 33%,#4a1f35 33% 66%,#b9a5b4 66%)' },
]

const PERCHE: [string, string][] = [
  [
    'Il metodo CAP: Consapevolezza, Autenticità, Presenza',
    'Tre domande al mattino. A ogni risposta la porta si apre un po’ di più.',
  ],
  [
    'Il voucher Wellness generato a fine articolo e inviato a Daniela',
    'Un tocco per condividere, solo se la persona lo sceglie.',
  ],
  ['I percorsi Reformer 1:1 allo Sliding Moment Lab', 'Lezioni rimaste e prenotazioni sempre sotto gli occhi.'],
  ['Le routine di @thebalanceddany e il Pilates Matwork', 'Esercizi a casa scelti da Daniela, con riscontro dopo ogni sessione.'],
  ['I posti che si liberano al Lab', 'Proposti da soli, prima a chi ha lezioni in scadenza.'],
  ['Le ricette di The Wellness Table e il Personal Food Shopper', 'Dalla ricetta alla lista della spesa in un tocco.'],
  ['Un approccio educativo, non clinico', 'Nessuna caloria, nessun peso, nessuna diagnosi.'],
]

export function App() {
  const { s, fai } = useStore()
  const inAttesa = richiesteInAttesa(s)
  const [menu, setMenu] = useState(false)

  // Prima degli effetti dei figli: la porta legge i colori dallo stile già applicato.
  useLayoutEffect(() => {
    document.body.dataset.s = s.stile
    document.body.dataset.v = s.vista
  }, [s.stile, s.vista])

  return (
    <>
      <header className="intestazione">
        <div>
          <h1>Sliding Wellness</h1>
          <p className="sm">
            <b className="vedi-come" aria-hidden="true">
              Vedi come
            </b>
            <span className="esteso">Concept con persone e dati di esempio.</span>
            <span className="breve" aria-hidden="true">
              Dati di esempio
            </span>
          </p>
        </div>
        <div className="comandi">
          <div className="viste" role="group" aria-label="Vista">
            <button aria-pressed={s.vista === 'cliente'} onClick={() => fai({ tipo: 'vista', vista: 'cliente' })}>
              <span className="esteso">Vedi come </span>
              <span className="chi-sono">trainee</span>
            </button>
            <button aria-pressed={s.vista === 'daniela'} onClick={() => fai({ tipo: 'vista', vista: 'daniela' })}>
              <span className="esteso">Vedi come </span>
              <span className="chi-sono">Daniela</span>
              {inAttesa > 0 && s.vista === 'cliente' && (
                <span className="bollo">
                  {inAttesa}
                  <span className="visually-hidden"> in attesa</span>
                </span>
              )}
            </button>
          </div>
          <Popover.Root open={menu} onOpenChange={setMenu}>
            <Popover.Trigger className="alt">Demo</Popover.Trigger>
            <Popover.Portal>
              <Popover.Positioner align="end" sideOffset={8} className="menu-posizione">
                <Popover.Popup className="menu" aria-label="Comandi della demo">
                  <p className="sm">Stile</p>
                  <div className="stili" role="group" aria-label="Stile">
                    {STILI.map((x) => (
                      <button key={x.id} aria-pressed={s.stile === x.id} onClick={() => fai({ tipo: 'stile', stile: x.id })}>
                        <i style={{ background: x.campione }} />
                        {x.nome}
                      </button>
                    ))}
                  </div>
                  <button
                    className="alt"
                    onClick={() => {
                      fai({ tipo: 'ricomincia' })
                      setMenu(false)
                    }}
                  >
                    Ricomincia la demo
                  </button>
                </Popover.Popup>
              </Popover.Positioner>
            </Popover.Portal>
          </Popover.Root>
        </div>
      </header>
      <main className="palco">
        <Telefono />
        <Studio />
      </main>
      <section className="perche" aria-labelledby="perche-titolo">
        <div>
          <h2 id="perche-titolo">Quello che già esiste, unito in un gesto al giorno</h2>
          {PERCHE.map(([prima, dopo]) => (
            <div className="voce" key={prima}>
              <p>{prima}</p>
              <p>{dopo}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
