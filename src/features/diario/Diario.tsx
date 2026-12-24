import { DOMANDE } from '../../data/checkin'
import { ANTA_PER_STATO, nomeGiorno, quando, riepilogo, settimana } from '../../state/settimana'
import { sessioneDiOggi } from '../../state/stato'
import { useStore } from '../../state/store'
import './diario.css'

export function Diario() {
  const { s } = useStore()
  const giorni = settimana(s)
  const r = riepilogo(giorni)

  return (
    <div className="duo">
      <div className="colonna">
        <div>
          <h2 style={{ fontSize: 28 }}>La tua settimana</h2>
          <p className="sm">Più ti sentivi bene, più la porta è aperta</p>
        </div>
        <ol className="settimana" aria-label="Ultimi sette giorni">
          {giorni.map((g) => {
            const nome = nomeGiorno(g.giorniFa)
            const vuoto = g.stato === null
            const anta = vuoto ? 0 : ANTA_PER_STATO[g.stato!]
            return (
              <li key={g.giorniFa}>
                <div className={`porticina${vuoto ? ' vuota' : ''}`} aria-hidden="true">
                  {!vuoto && (
                    <>
                      <i style={{ width: `${anta}%` }} />
                      <i style={{ width: `${anta}%` }} />
                    </>
                  )}
                </div>
                <span aria-hidden="true">{g.giorniFa === 0 ? 'Oggi' : nome.slice(0, 3)}</span>
                <span className="visually-hidden">
                  {g.giorniFa === 0 ? 'Oggi' : nome}: {vuoto ? 'nessun check-in' : DOMANDE[0].opzioni[g.stato!].toLowerCase()}
                </span>
              </li>
            )
          })}
        </ol>
        <div className="tre-righe">
          <p>
            <b>
              Sei tornata {r.ritorni} {r.ritorni === 1 ? 'volta' : 'volte'} in 7 giorni
            </b>
            I giorni vuoti non azzerano nulla.
          </p>
          {r.piuSpesso && (
            <p>
              <b>Più spesso ti sei sentita {r.piuSpesso}</b>
              {sessioneDiOggi(s) ? 'Hai anche fatto la scheda di Daniela.' : 'La scheda di Daniela ti aspetta in Movimento.'}
            </p>
          )}
          <p>
            <b>Daniela ti scrive</b>
            {s.messaggio}
          </p>
        </div>
      </div>
      <div className="colonna">
        <div className="separa">
          <h2 style={{ fontSize: 28 }}>Il tuo diario</h2>
          <p className="sm">Conta la continuità, non la perfezione</p>
        </div>
        <ul className="diario">
          {s.diario.map((v, i) => (
            <li key={`${v.giorniFa}-${i}`}>
              <p className="sm">{quando(v.giorniFa)}</p>
              <p>
                <b>{v.testo}</b>
              </p>
            </li>
          ))}
        </ul>
        <div className="note">
          <p>Il diario è tuo. Daniela vede solo quello che scegli di condividere.</p>
        </div>
      </div>
    </div>
  )
}
