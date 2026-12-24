import { useEffect, useRef, useState } from 'react'
import { useStore } from '../../state/store'
import { Combo } from '../movimento/Combo'
import { Formule } from '../movimento/Formule'

/** Tutto ciò che si può fare al Lab: Sessione 0, formule di Pilates, Work & Wellness. */
export function Lab() {
  const { s, fai } = useStore()
  const [combo, setCombo] = useState(false)
  const apriCombo = useRef<HTMLButtonElement>(null)
  const primo = useRef(true)

  // Chiudendo la combo, il focus torna sul pulsante che l'ha aperta.
  useEffect(() => {
    if (primo.current) primo.current = false
    else if (!combo) apriCombo.current?.focus()
  }, [combo])

  if (combo)
    return (
      <div className="colonna stretto">
        <Combo chiudi={() => setCombo(false)} />
      </div>
    )

  return (
    <>
      <div>
        <p className="sm">Sliding Moment Lab, Trezzano sul Naviglio</p>
        <h2 tabIndex={-1} className="titolo-schermata">
          Scopri il Lab
        </h2>
      </div>
      <div className="note">
        <h3>Non sai da dove partire?</h3>
        <p style={{ margin: '6px 0 10px' }}>
          {s.bussola.completata
            ? 'Hai completato la bussola: la Sessione 0 di 50 minuti è gratuita, con 20 € di credito se prosegui.'
            : 'La Sessione 0 dura 50 minuti. Completando la bussola è gratuita, con 20 € di credito se prosegui.'}
        </p>
        <button className="go" onClick={() => fai({ tipo: 'bussolaApri' })}>
          {!s.bussola.completata
            ? 'Fai la bussola'
            : s.sessione0
              ? 'Rivedi la bussola inviata'
              : 'Rivedi la bussola e chiedi la Sessione 0'}
        </button>
      </div>
      <div className="duo">
        <div className="colonna">
          <Formule />
        </div>
        <div className="colonna">
          <div className="note">
            <h3>Work &amp; Wellness</h3>
            <p style={{ margin: '6px 0 10px' }}>
              Prenoti per lavorare. Aggiungi un momento per te: sala, attività e doccia in una sola richiesta.
            </p>
            <div className="row">
              <button ref={apriCombo} className="alt" onClick={() => setCombo(true)}>
                {s.combo.stato ? 'Vedi la tua combo' : 'Componi la tua combo'}
              </button>
              {s.combo.stato && (
                <span className="tag">{s.combo.stato === 'confermata' ? 'Confermata' : 'Richiesta inviata'}</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
