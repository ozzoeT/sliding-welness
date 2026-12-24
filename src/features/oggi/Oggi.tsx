import { useEffect, useRef } from 'react'
import { DOMANDE } from '../../data/checkin'
import { CLIENTE } from '../../data/persone'
import { gestoDelGiorno, sintesiBussola } from '../../state/stato'
import { useStore } from '../../state/store'
import type { FaseRespiro } from './useRespiro'

interface Props {
  respiro: FaseRespiro | null
  iniziaRespiro: () => void
  fermaRespiro: () => void
}

export function Oggi({ respiro, iniziaRespiro, fermaRespiro }: Props) {
  const { s, fai } = useStore()
  const titolo = useRef<HTMLHeadingElement>(null)
  const n = s.risposte.length
  const primoGiro = useRef(true)

  // Il pulsante appena premuto sparisce: il focus passa al nuovo titolo, che viene anche letto.
  useEffect(() => {
    if (primoGiro.current) {
      primoGiro.current = false
      return
    }
    titolo.current?.focus()
  }, [n, s.fatto, respiro === null])

  if (respiro) {
    const testo = respiro.fase === 'attesa' ? 'Preparati' : respiro.fase === 'dentro' ? 'Inspira' : 'Espira'
    return (
      <>
        <div className="respiro" role="status">
          <h2 ref={titolo} tabIndex={-1}>
            {testo}
          </h2>
          <p className="sm" style={{ marginTop: 8 }}>
            {respiro.fase === 'attesa' ? 'Le porte seguono il tuo respiro' : `Respiro ${respiro.ciclo} di 4`}
          </p>
        </div>
        <button className="alt" onClick={fermaRespiro}>
          Interrompi
        </button>
      </>
    )
  }

  if (n < DOMANDE.length) {
    const d = DOMANDE[n]
    return (
      <>
        <div>
          <p className="sm">{n ? `${d.pilastro} · ${n + 1} di ${DOMANDE.length}` : `Buongiorno, ${CLIENTE.nome}`}</p>
          <h2 ref={titolo} tabIndex={-1} className="titolo-schermata">
            {d.testo}
          </h2>
        </div>
        <div className="opzioni" role="group" aria-label={d.testo}>
          {d.opzioni.map((o, i) => (
            <button key={o} onClick={() => fai({ tipo: 'rispondi', indice: i })}>
              {o}
            </button>
          ))}
        </div>
        {n ? (
          <button className="alt" onClick={() => fai({ tipo: 'indietro' })}>
            Indietro
          </button>
        ) : (
          <div className="note">
            <p className="sm">Daniela ti scrive</p>
            <p>{s.messaggio}</p>
          </div>
        )}
      </>
    )
  }

  const g = gestoDelGiorno(s)!
  const [, bisogno, tempo] = s.risposte
  const conRespiro = bisogno === 1 && tempo === 0
  const bussola = sintesiBussola(s)

  return (
    <>
      <div>
        <p className="sm">Il tuo gesto di oggi · {DOMANDE[2].opzioni[tempo]}</p>
        <h2 ref={titolo} tabIndex={-1} className="titolo-schermata" style={{ marginBottom: 10 }}>
          {g.titolo}
        </h2>
        <p>{g.testo}</p>
        {bussola && (
          <p className="sm" style={{ marginTop: 10 }}>
            <b>Dalla tua bussola.</b> {bussola.microPasso}
          </p>
        )}
      </div>
      {s.fatto ? (
        <>
          <div className="note">
            <b>Fatto. È nel tuo diario.</b>
          </div>
          <div>
            <button
              className={s.condiviso ? 'alt' : 'go'}
              style={{ width: '100%' }}
              aria-pressed={s.condiviso}
              onClick={() => fai({ tipo: 'condividi' })}
            >
              {s.condiviso ? 'Condiviso con Daniela. Annulla' : 'Condividi con Daniela'}
            </button>
            <p className="sm" style={{ marginTop: 6 }}>
              {s.condiviso
                ? 'Daniela vede come stai, di cosa hai bisogno e il gesto.'
                : 'Se condividi, Daniela vede come stai, di cosa hai bisogno e il gesto.'}
            </p>
          </div>
        </>
      ) : (
        <div className="row">
          {conRespiro && (
            <button className="go" onClick={iniziaRespiro}>
              Inizia il respiro
            </button>
          )}
          {bisogno === 0 && (
            <button className="alt" onClick={() => fai({ tipo: 'sezione', sezione: 'movimento' })}>
              Esercizi di Daniela
            </button>
          )}
          {bisogno === 2 && tempo === 2 && (
            <button className="alt" onClick={() => fai({ tipo: 'sezione', sezione: 'tavola' })}>
              Scegli la ricetta
            </button>
          )}
          <button className={conRespiro ? 'alt' : 'go'} onClick={() => fai({ tipo: 'fatto' })}>
            L’ho fatto
          </button>
        </div>
      )}
      <button className="alt" onClick={() => fai({ tipo: 'rifai' })}>
        Rifai il check-in
      </button>
      <button className="alt" onClick={() => fai({ tipo: 'sezione', sezione: 'diario' })}>
        Guarda la tua settimana
      </button>
    </>
  )
}
