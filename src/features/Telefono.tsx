import { useEffect } from 'react'
import { APERTURA_CHECKIN } from '../data/checkin'
import { checkInCompleto, type Scheda } from '../state/stato'
import { useStore } from '../state/store'
import { Porta } from '../ui/porta/Porta'
import { Diario } from './diario/Diario'
import { Oggi } from './oggi/Oggi'
import { aperturaRespiro, useRespiro } from './oggi/useRespiro'

const SCHEDE: { id: Scheda; nome: string }[] = [
  { id: 'oggi', nome: 'Oggi' },
  { id: 'movimento', nome: 'Movimento' },
  { id: 'tavola', nome: 'Tavola' },
  { id: 'diario', nome: 'Diario' },
]

function InArrivo({ nome }: { nome: string }) {
  return (
    <div>
      <h2 style={{ fontSize: 28 }}>{nome}</h2>
      <p className="sm" style={{ marginTop: 6 }}>
        Questa schermata arriva nelle prossime tappe. Il riferimento è nel prototipo.
      </p>
    </div>
  )
}

export function Telefono() {
  const { s, fai } = useStore()
  const respiro = useRespiro(() => fai({ tipo: 'fatto' }))
  const { fase, ferma } = respiro

  // Il respiro si ferma se la persona cambia schermata, rifà il check-in o ricomincia la demo.
  const valido = s.scheda === 'oggi' && checkInCompleto(s) && !s.fatto
  useEffect(() => {
    if (fase && !valido) ferma()
  }, [fase, valido, ferma])

  const porta = fase ? aperturaRespiro(fase) : { apertura: APERTURA_CHECKIN[s.risposte.length], durata: 1.1 }

  return (
    <section className="app telefono" aria-label="App cliente">
      <Porta {...porta} alta={!!fase} nascosta={s.scheda !== 'oggi'} stile={s.stile} />
      <div className="corpo">
        {s.scheda === 'oggi' ? (
          <Oggi
            respiro={fase}
            iniziaRespiro={() => {
              respiro.inizia()
              document.querySelector('.scena')?.scrollIntoView({ block: 'nearest' })
            }}
            fermaRespiro={ferma}
          />
        ) : s.scheda === 'diario' ? (
          <Diario />
        ) : (
          <InArrivo nome={SCHEDE.find((x) => x.id === s.scheda)!.nome} />
        )}
      </div>
      <nav className="nav" aria-label="Sezioni">
        {SCHEDE.map((x) => (
          <button
            key={x.id}
            aria-current={s.scheda === x.id ? 'page' : undefined}
            onClick={() => fai({ tipo: 'scheda', scheda: x.id })}
          >
            {x.nome}
          </button>
        ))}
      </nav>
    </section>
  )
}
