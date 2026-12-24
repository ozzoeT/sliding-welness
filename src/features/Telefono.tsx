import { useEffect, useRef } from 'react'
import { APERTURA_CHECKIN } from '../data/checkin'
import { checkInCompleto, type Sezione } from '../state/stato'
import { useStore } from '../state/store'
import { Porta } from '../ui/porta/Porta'
import { Bussola } from './bussola/Bussola'
import { Diario } from './diario/Diario'
import { Icona, type NomeIcona } from '../ui/Icona'
import { Lab } from './lab/Lab'
import { Movimento } from './movimento/Movimento'
import { Tavola } from './tavola/Tavola'
import { Oggi } from './oggi/Oggi'
import { aperturaRespiro, useRespiro } from './oggi/useRespiro'

const SCHEDE: { id: Sezione; nome: string; icona: NomeIcona }[] = [
  { id: 'oggi', nome: 'Home', icona: 'home' },
  { id: 'movimento', nome: 'Movimento', icona: 'movimento' },
  { id: 'tavola', nome: 'Tavola', icona: 'tavola' },
  { id: 'diario', nome: 'Diario', icona: 'diario' },
  { id: 'lab', nome: 'Il Lab', icona: 'lab' },
]

export function Telefono() {
  const { s, fai } = useStore()
  const telefono = useRef<HTMLElement>(null)
  const respiro = useRespiro(() => fai({ tipo: 'fatto' }))
  const { fase, ferma } = respiro

  // Il respiro si ferma se la persona cambia schermata, rifà il check-in o ricomincia la demo.
  const valido = s.sezione === 'oggi' && checkInCompleto(s) && !s.fatto
  useEffect(() => {
    if (fase && !valido) ferma()
  }, [fase, valido, ferma])

  const bussola = s.bussola.aperta
  // Nella bussola la porta si apre a ogni passaggio, come nel check-in.
  const porta = fase
    ? aperturaRespiro(fase)
    : {
        apertura: APERTURA_CHECKIN[bussola ? s.bussola.passo : s.risposte.length],
        durata: 1.1,
      }

  // Ogni schermata parte dall'alto. Chiusa la bussola, il focus torna al titolo.
  const schermo = useRef<HTMLDivElement>(null)
  const eraAperta = useRef(bussola)
  useEffect(() => {
    schermo.current?.scrollTo(0, 0)
    if (eraAperta.current && !bussola) schermo.current?.querySelector('h2')?.focus({ preventScroll: true })
    eraAperta.current = bussola
  }, [s.sezione, bussola, s.bussola.passo])

  return (
    <section ref={telefono} className="app telefono" aria-label="App cliente">
      <div ref={schermo} className={bussola || s.sezione === 'oggi' ? 'schermo con-porta' : 'schermo'}>
        <Porta {...porta} alta={!!fase} nascosta={!bussola && s.sezione !== 'oggi'} stile={s.stile} />
        <div className="corpo">
          {bussola ? (
            <Bussola />
          ) : s.sezione === 'oggi' ? (
            <Oggi
              respiro={fase}
              iniziaRespiro={() => {
                respiro.inizia()
                document.querySelector('.scena')?.scrollIntoView({ block: 'nearest' })
              }}
              fermaRespiro={ferma}
            />
          ) : s.sezione === 'movimento' ? (
            <Movimento telefono={telefono} />
          ) : s.sezione === 'tavola' ? (
            <Tavola />
          ) : s.sezione === 'diario' ? (
            <Diario />
          ) : (
            <Lab />
          )}
        </div>
      </div>
      {!bussola && (
        <nav className="nav" aria-label="Sezioni">
          {SCHEDE.map((x) => (
            <button
              key={x.id}
              aria-current={s.sezione === x.id ? 'page' : undefined}
              onClick={() => fai({ tipo: 'sezione', sezione: x.id })}
            >
              <Icona nome={x.icona} />
              {x.nome}
            </button>
          ))}
        </nav>
      )}
    </section>
  )
}
