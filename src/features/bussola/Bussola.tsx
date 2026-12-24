import { useEffect, useRef } from 'react'
import { AREE, SESSIONE_0 } from '../../data/bussola'
import { sintesiBussola } from '../../state/stato'
import { useStore } from '../../state/store'
import './bussola.css'

/** Primo accesso: un'area, tre elementi, una sintesi. Ricalca la bussola del sito. */
export function Bussola() {
  const { s, fai } = useStore()
  const b = s.bussola
  const titolo = useRef<HTMLHeadingElement>(null)
  const primo = useRef(true)

  useEffect(() => {
    if (primo.current) {
      primo.current = false
      return
    }
    titolo.current?.focus()
  }, [b.passo])

  const vai = (passo: 0 | 1 | 2 | 3) => fai({ tipo: 'bussolaPasso', passo })
  const chiudi = () => fai({ tipo: 'bussolaChiudi' })

  if (b.passo === 0)
    return (
      <>
        <div>
          <p className="sm">Prima di iniziare</p>
          <h2 ref={titolo} tabIndex={-1} className="titolo-schermata">
            Una bussola, non un test.
          </h2>
          <p style={{ marginTop: 8 }}>In pochi minuti individui un’area e tre elementi concreti: la base del tuo Punto A.</p>
        </div>
        <ol className="tre-passi">
          <li>
            <b>Scegli un’area</b>
            <span className="sm">Parti dal tema che senti più vicino al tuo momento attuale.</span>
          </li>
          <li>
            <b>Seleziona 3 elementi</b>
            <span className="sm">Individua tre aspetti concreti che raccontano meglio il tuo Punto A.</span>
          </li>
          <li>
            <b>Genera la bussola</b>
            <span className="sm">Ottieni una sintesi da portare nella Sessione 0.</span>
          </li>
        </ol>
        <div className="note">
          <p>
            <b>Privacy.</b> Le tue risposte restano su questo telefono. Daniela le riceve soltanto se chiedi la Sessione 0.
          </p>
        </div>
        <button className="go" onClick={() => vai(1)}>
          Inizia
        </button>
        <button className="alt" onClick={chiudi}>
          Salta per ora
        </button>
      </>
    )

  if (b.passo === 1)
    return (
      <>
        <div>
          <p className="sm">Passaggio 1 di 3</p>
          <h2 ref={titolo} tabIndex={-1} className="titolo-schermata">
            Da dove vuoi iniziare?
          </h2>
          <p className="sm" style={{ marginTop: 6 }}>
            Scegli una sola area. Potrai sempre tornare indietro e cambiarla.
          </p>
        </div>
        <div className="scelte" role="group" aria-label="Area">
          {AREE.map((a, i) => (
            <button key={a.nome} aria-pressed={b.area === i} onClick={() => fai({ tipo: 'bussolaArea', area: i })}>
              {a.nome}
            </button>
          ))}
        </div>
        <div className="row">
          <button className="alt" onClick={() => vai(0)}>
            Indietro
          </button>
          <button className="go" disabled={b.area === null} onClick={() => vai(2)}>
            Continua
          </button>
        </div>
      </>
    )

  if (b.passo === 2 && b.area !== null) {
    const area = AREE[b.area]
    const pieno = b.elementi.length >= 3
    return (
      <>
        <div>
          <p className="sm">Passaggio 2 di 3 · {area.nome}</p>
          <h2 ref={titolo} tabIndex={-1} className="titolo-schermata">
            Scegli tre elementi.
          </h2>
          <p className="sm" style={{ marginTop: 6 }}>
            Seleziona i tre aspetti che senti più rappresentativi in questo momento.
          </p>
        </div>
        <p className="contatore" role="status" aria-label={`${b.elementi.length} elementi scelti su 3`}>
          {b.elementi.length} / 3
        </p>
        <div className="scelte" role="group" aria-label="Elementi">
          {area.elementi.map((e, i) => {
            const scelto = b.elementi.includes(i)
            return (
              <button
                key={e}
                aria-pressed={scelto}
                disabled={pieno && !scelto}
                onClick={() => fai({ tipo: 'bussolaElemento', elemento: i })}
              >
                {e}
              </button>
            )
          })}
        </div>
        <div className="row">
          <button className="alt" onClick={() => vai(1)}>
            Indietro
          </button>
          <button className="go" disabled={b.elementi.length !== 3} onClick={() => vai(3)}>
            Genera la tua bussola
          </button>
        </div>
      </>
    )
  }

  const x = sintesiBussola(s)
  if (!x) return null
  return (
    <>
      <div>
        <p className="sm">Passaggio 3 di 3</p>
        <h2 ref={titolo} tabIndex={-1} className="titolo-schermata">
          La tua prima bussola.
        </h2>
        <p className="sm" style={{ marginTop: 6 }}>
          Questa non è una diagnosi né un percorso automatico: è una sintesi iniziale da cui partire nella Sessione 0.
        </p>
      </div>
      <dl className="sintesi">
        <div>
          <dt>Area scelta</dt>
          <dd>{x.area}</dd>
        </div>
        <div>
          <dt>Titolo</dt>
          <dd>{x.titolo}</dd>
        </div>
        <div>
          <dt>3 elementi</dt>
          <dd>{x.elementi.map((e) => `«${e}»`).join(' · ')}</dd>
        </div>
        <div>
          <dt>Parole chiave</dt>
          <dd className="chiavi">
            {x.paroleChiave.map((k) => (
              <span key={k}>{k}</span>
            ))}
          </dd>
        </div>
        <div>
          <dt>Micro-passo iniziale</dt>
          <dd>{x.microPasso}</dd>
        </div>
      </dl>
      <div>
        <label htmlFor="obiettivo" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
          In una riga, qual è il tuo obiettivo? <span className="sm">(facoltativo)</span>
        </label>
        <input
          id="obiettivo"
          className="campo"
          type="text"
          autoComplete="off"
          placeholder="Es. Ritrovare continuità senza sentirmi sempre sotto pressione"
          value={b.obiettivo}
          onChange={(e) => fai({ tipo: 'bussolaObiettivo', testo: e.target.value })}
        />
      </div>
      <div className="note">
        <p>
          <b>Il valore del tuo primo passo.</b> {SESSIONE_0.testo}
        </p>
      </div>
      <div>
        <button
          className={s.sessione0 ? 'alt' : 'go'}
          style={{ width: '100%' }}
          aria-pressed={s.sessione0}
          onClick={() => fai({ tipo: 'sessione0' })}
        >
          {s.sessione0 ? 'Richiesta inviata. Annulla' : 'Richiedi la Sessione 0 gratuita'}
        </button>
        <p className="sm" role="status" style={{ marginTop: 6 }}>
          {s.sessione0
            ? 'Daniela ha la tua bussola e ti risponde entro 24 ore.'
            : 'Se la chiedi, Daniela riceve area, tre elementi, micro-passo e obiettivo. Altrimenti la bussola resta qui.'}
        </p>
      </div>
      <button className="alt" onClick={chiudi}>
        Entra nell’app
      </button>
      <button className="alt" onClick={() => fai({ tipo: 'bussolaRicomincia' })}>
        Ricomincia la bussola
      </button>
    </>
  )
}
