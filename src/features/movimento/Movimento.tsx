import { useEffect, useRef, useState, type RefObject } from 'react'
import { ESERCIZI, VERSIONI, minuti } from '../../data/esercizi'
import { PERCORSO, prossimiOrari } from '../../data/orari'
import { daPrenotare, sessioneDiOggi } from '../../state/stato'
import { useStore } from '../../state/store'
import { Miniatura } from '../../ui/Figura'
import { Combo } from './Combo'
import { Formule } from './Formule'
import { Player } from './Player'
import './movimento.css'

export function Movimento({ telefono }: { telefono: RefObject<HTMLElement | null> }) {
  const { s, fai } = useStore()
  const [lettore, setLettore] = useState<null | { live: boolean }>(null)
  const [combo, setCombo] = useState(false)
  const apriCombo = useRef<HTMLButtonElement>(null)
  const primo = useRef(true)
  const ritorno = useRef<HTMLButtonElement | null>(null)

  // Chiudendo la combo, il focus torna sul pulsante che l'ha aperta.
  useEffect(() => {
    if (primo.current) primo.current = false
    else if (!combo) apriCombo.current?.focus()
  }, [combo])

  const orari = prossimiOrari()
  const oggi = sessioneDiOggi(s)
  const versione = VERSIONI.find((v) => v.id === s.versioneScheda)!
  const restano = daPrenotare(s)
  const confermate = s.prenotazioni.filter((p) => p.stato === 'confermata').length
  const richieste = s.prenotazioni.length - confermate

  const apri = (live: boolean, b: HTMLButtonElement) => {
    ritorno.current = b
    setLettore({ live })
    telefono.current?.scrollIntoView({ block: 'start' })
  }

  if (combo) return <Combo chiudi={() => setCombo(false)} />

  return (
    <>
      <div>
        <p className="sm">Prima della prossima lezione</p>
        <h2 style={{ fontSize: 28, marginTop: 4 }}>A casa con Daniela</h2>
        <p className="sm" style={{ marginTop: 4 }}>
          {s.casa.esercizi.length} esercizi. Serve solo un tappetino.
        </p>
      </div>
      {s.casa.nuova && <p className="tag">Nuova scheda da Daniela</p>}

      <fieldset className="versioni">
        <legend>Quanto tempo hai oggi?</legend>
        {VERSIONI.map((v) => (
          <label key={v.id}>
            <input
              type="radio"
              name="versione"
              value={v.id}
              checked={s.versioneScheda === v.id}
              onChange={() => fai({ tipo: 'versioneScheda', versione: v.id })}
            />
            <span>
              <b>{v.nome}</b>
              <span className="sm">
                {v.giri} {v.giri === 1 ? 'giro' : 'giri'}, circa {minuti(s.casa.esercizi, v.giri)} min
              </span>
              <span className="sm">{v.per}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <ul className="esercizi">
        {s.casa.esercizi.map((i) => (
          <li key={i}>
            <Miniatura esercizio={i} />
            <div>
              <b>{ESERCIZI[i].nome}</b>
              <p className="sm">{ESERCIZI[i].secondi} secondi</p>
            </div>
          </li>
        ))}
      </ul>

      {s.casa.inPausa ? (
        <div className="note" role="status">
          <b>Scheda in pausa</b>
          <p>Hai segnalato un fastidio. Senti Daniela prima di riprendere: la riattiva lei.</p>
        </div>
      ) : (
        <div>
          <button className="go" style={{ width: '100%' }} onClick={(e) => apri(false, e.currentTarget)}>
            {oggi ? 'Rifai la sessione' : `Inizia la versione ${versione.nome.toLowerCase()}`}
          </button>
          <p className="sm" style={{ marginTop: 6 }}>
            Alla fine ti chiedo com’è andata. La risposta arriva a Daniela.
          </p>
        </div>
      )}

      <div className="note">
        <h3>Vuoi farla insieme?</h3>
        <p style={{ margin: '6px 0 10px' }}>15 minuti in video con Daniela, per rivedere i movimenti.</p>
        <button className="alt" onClick={(e) => apri(true, e.currentTarget)}>
          Entra in videochiamata
        </button>
      </div>

      <div className="separa">
        <h2 style={{ fontSize: 28 }}>{PERCORSO.nome}</h2>
        <p className="sm">
          Percorso da {PERCORSO.lezioni} lezioni, {PERCORSO.luogo}
        </p>
      </div>
      <div>
        <div className="punti" aria-hidden="true">
          {Array.from({ length: PERCORSO.lezioni }, (_, i) => (
            <i
              key={i}
              className={
                i < PERCORSO.fatte ? 'f' : i < PERCORSO.fatte + confermate ? 'b' : i < PERCORSO.fatte + s.prenotazioni.length ? 'r' : ''
              }
            />
          ))}
        </div>
        <p style={{ marginTop: 8 }}>
          {PERCORSO.fatte} fatte, {confermate} {confermate === 1 ? 'confermata' : 'confermate'}
          {richieste > 0 && `, ${richieste} in attesa di conferma`}, {restano} da prenotare
        </p>
      </div>
      <div>
        <h3>Prossimi orari</h3>
        <p className="sm" style={{ marginTop: 4 }}>
          Mandi una richiesta. Daniela la conferma e la vedi qui.
        </p>
        <ul className="orari">
          {orari.map((o) => {
            const p = s.prenotazioni.find((x) => x.orario === o.id)
            return (
              <li key={o.id}>
                <span>
                  {o.etichetta}
                  {p && (
                    <span className="tag" style={{ display: 'block' }}>
                      {p.stato === 'confermata' ? 'Confermata da Daniela' : 'Richiesta inviata'}
                    </span>
                  )}
                </span>
                {p ? (
                  <button className="alt" onClick={() => fai({ tipo: 'annullaPrenotazione', orario: o.id, etichetta: o.etichetta })}>
                    Annulla
                  </button>
                ) : (
                  <button className="go" disabled={restano <= 0} onClick={() => fai({ tipo: 'prenota', orario: o.id })}>
                    Prenota
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </div>
      <Formule />

      <div className="note">
        <h3>Work &amp; Wellness</h3>
        <p style={{ margin: '6px 0 10px' }}>
          Prenoti per lavorare. Aggiungi un momento per te: sala, attività e doccia in una sola richiesta.
        </p>
        <div className="row">
          <button ref={apriCombo} className="alt" onClick={() => setCombo(true)}>
            {s.combo.stato ? 'Vedi la tua combo' : 'Componi la tua combo'}
          </button>
          {s.combo.stato && <span className="tag">{s.combo.stato === 'confermata' ? 'Confermata' : 'Richiesta inviata'}</span>}
        </div>
      </div>

      <div className="note">
        <h3>Vuoi cambiare direzione?</h3>
        {s.bussola.completata ? (
          <>
            <p style={{ margin: '6px 0 10px' }}>
              Hai completato la bussola: la Sessione 0 di 50 minuti è gratuita, con 20 € di credito se prosegui.
            </p>
            <button className="alt" onClick={() => fai({ tipo: 'bussolaApri' })}>
              {s.sessione0 ? 'Rivedi la bussola inviata' : 'Rivedi la bussola e chiedi la Sessione 0'}
            </button>
          </>
        ) : (
          <>
            <p style={{ margin: '6px 0 10px' }}>
              La Sessione 0 dura 50 minuti. Completando la bussola è gratuita, con 20 € di credito se prosegui.
            </p>
            <button className="alt" onClick={() => fai({ tipo: 'bussolaApri' })}>
              Fai la bussola
            </button>
          </>
        )}
      </div>

      <Player
        aperto={!!lettore}
        live={!!lettore?.live}
        contenitore={telefono}
        chiudi={() => {
          setLettore(null)
          // Il pulsante di partenza può essere sparito (scheda in pausa): si torna al titolo.
          requestAnimationFrame(() => {
            const b = ritorno.current
            if (b?.isConnected) b.focus()
            else (document.querySelector('.telefono h2') as HTMLElement | null)?.focus()
          })
        }}
      />
    </>
  )
}
