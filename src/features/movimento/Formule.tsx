import { AKUIS, lezioniGruppo, PILATES, POSTI_GRUPPO } from '../../data/formule'
import { PERCORSO } from '../../data/orari'
import { postiOccupati } from '../../state/stato'
import { useStore } from '../../state/store'

/** Le cinque formule di Pilates e AKUIS, con i testi del sito. Nessun prezzo, nessuna durata. */
export function Formule() {
  const { s, fai } = useStore()
  const lezioni = lezioniGruppo()

  const chiedi = (id: string, nome: string) => {
    const chiesto = s.formule.includes(id)
    return (
      <button
        className="alt"
        aria-pressed={chiesto}
        aria-label={chiesto ? `Annulla la richiesta su ${nome}` : `Chiedi a Daniela di ${nome}`}
        onClick={() => fai({ tipo: 'chiediFormula', formula: id })}
      >
        {chiesto ? 'Annulla' : 'Chiedi a Daniela'}
      </button>
    )
  }

  return (
    <section className="formule" aria-labelledby="titolo-formule">
      <div className="separa">
        <h2 id="titolo-formule" style={{ fontSize: 28 }}>
          Il tuo Pilates
        </h2>
        <p className="sm">{PILATES.titolo}</p>
      </div>
      <ul className="lista-formule">
        {PILATES.formule.map((f) => (
          <li key={f.id}>
            <div className="riga-formula">
              <span>
                <b>{f.nome}</b>
                <span className="sm">{f.testo}</span>
                {s.formule.includes(f.id) && <span className="tag">Richiesta inviata</span>}
              </span>
              {f.nome === PERCORSO.nome ? <span className="tag">Il tuo percorso</span> : f.id !== 'reformer-gruppo' && chiedi(f.id, f.nome)}
            </div>
            {f.id === 'reformer-gruppo' && (
              <ul className="gruppi" aria-label="Prossime lezioni in piccolo gruppo (esempio)">
                {lezioni.map((l) => {
                  const mio = s.gruppo.includes(l.id)
                  const occupati = postiOccupati(s, l)
                  const pieno = !mio && occupati >= POSTI_GRUPPO
                  return (
                    <li key={l.id}>
                      <span>
                        {l.etichetta}
                        <span className="posti" role="img" aria-label={`${occupati} posti occupati su ${POSTI_GRUPPO}`}>
                          {Array.from({ length: POSTI_GRUPPO }, (_, i) => (
                            <i key={i} className={i < l.iscritti.length ? 'f' : i < occupati ? 'r' : ''} />
                          ))}
                        </span>
                        {mio && <span className="tag">Posto richiesto</span>}
                      </span>
                      {pieno ? (
                        <button className="alt" disabled>
                          Completo
                        </button>
                      ) : (
                        <button
                          className="alt"
                          aria-pressed={mio}
                          aria-label={mio ? `Lascia il posto di ${l.etichetta}` : `Chiedi un posto per ${l.etichetta}`}
                          onClick={() => fai({ tipo: 'gruppo', lezione: l.id })}
                        >
                          {mio ? 'Lascia il posto' : 'Chiedi un posto'}
                        </button>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </li>
        ))}
      </ul>
      <p className="sm">{PILATES.chiusura}</p>

      <details className="akuis">
        <summary>
          <b>{AKUIS.nome}</b>
          <span className="sm">{AKUIS.testo}</span>
        </summary>
        <dl>
          {AKUIS.voci.map((v) => (
            <div key={v.nome}>
              <dt>{v.nome}</dt>
              <dd>{v.testo}</dd>
            </div>
          ))}
        </dl>
        <p className="sm">{AKUIS.metodo}</p>
        <div className="row">
          {chiedi(AKUIS.id, AKUIS.nome)}
          {s.formule.includes(AKUIS.id) && <span className="tag">Richiesta inviata</span>}
        </div>
      </details>

      <p className="sm" role="status">
        {s.formule.length + s.gruppo.length > 0
          ? 'Daniela ha le tue richieste: prezzi, durate e giorni te li dice lei.'
          : 'Le richieste arrivano a Daniela. Prezzi e durate te li dice lei.'}
      </p>
    </section>
  )
}
