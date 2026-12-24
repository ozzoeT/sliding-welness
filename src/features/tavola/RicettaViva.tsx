import { useEffect, useRef, useState } from 'react'
import type { Ricetta } from '../../data/ricette'
import { dose, quantita } from '../../state/tavola'
import { useStore } from '../../state/store'

/** Il formato «Living Recipe» del blog: dosi, ingredienti, passo per passo, domanda finale. */
export function RicettaViva({ ricetta: r, chiudi }: { ricetta: Ricetta; chiudi: () => void }) {
  const { s, fai } = useStore()
  const n = s.dosi[r.id] ?? r.base
  const titolo = useRef<HTMLHeadingElement>(null)
  const inSpesa = s.spesa.includes(r.id)

  useEffect(() => {
    titolo.current?.closest('.schermo')?.scrollTo(0, 0)
    titolo.current?.focus({ preventScroll: true })
  }, [])

  return (
    <>
      <button className="alt indietro" onClick={chiudi}>
        ← Tutte le ricette
      </button>
      <div>
        <p className="sm">The Wellness Table · Living Recipe {r.numero}</p>
        <h2 ref={titolo} tabIndex={-1} className="titolo-schermata">
          {r.titolo}
        </h2>
        <p style={{ marginTop: 8 }}>{r.sottotitolo}</p>
        <p className="sm" style={{ marginTop: 6 }}>
          Ricetta a cura di Daniela Lapenna · {r.info.join(' · ')}
        </p>
      </div>

      <div className="duo">
        <div className="colonna">
          <section aria-labelledby={`ing-${r.id}`}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <h3 id={`ing-${r.id}`}>Ingredienti</h3>
              <div className="dosi" role="group" aria-label="Dosi">
                <button
                  aria-label={`Togli una ${r.dose[0]}`}
                  disabled={n <= 1}
                  onClick={() => fai({ tipo: 'dosi', ricetta: r.id, n: n - 1 })}
                >
                  −
                </button>
                <output aria-live="polite">{dose(r, n)}</output>
                <button
                  aria-label={`Aggiungi una ${r.dose[0]}`}
                  disabled={n >= 8}
                  onClick={() => fai({ tipo: 'dosi', ricetta: r.id, n: n + 1 })}
                >
                  +
                </button>
              </div>
            </div>
            <ul className="ingredienti">
              {r.ingredienti.map((i) => (
                <li key={i.nome}>
                  <span>{i.nome}</span>
                  <b>{quantita(i, n, r.base)}</b>
                </li>
              ))}
            </ul>
            {r.nota && (
              <p className="sm" style={{ marginTop: 8 }}>
                {r.nota}
              </p>
            )}
            <button
              className={inSpesa ? 'alt' : 'go'}
              style={{ marginTop: 12, width: '100%' }}
              onClick={() => fai({ tipo: 'spesa', ricetta: r.id })}
            >
              {inSpesa ? 'Nella spesa. Togli' : `Aggiungi alla spesa per ${dose(r, n)}`}
            </button>
          </section>
        </div>
        <div className="colonna">
          <PassoPasso passi={r.passi} />

          <div className="note">
            <p className="sm">Sliding Prompt · {r.prompt.titolo}</p>
            <p style={{ fontSize: 18, margin: '6px 0 12px' }}>{r.prompt.domanda}</p>
            <label htmlFor={`journal-${r.id}`} style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
              Il tuo Sliding Journal
            </label>
            <textarea
              id={`journal-${r.id}`}
              value={s.journal[r.id] ?? ''}
              placeholder="Nessuna risposta giusta o sbagliata"
              onChange={(e) => fai({ tipo: 'journal', ricetta: r.id, testo: e.target.value })}
            />
            <p className="sm" style={{ marginTop: 6 }}>
              Resta su questo dispositivo. Daniela non lo vede.
            </p>
          </div>

          <div className="sm">
            <p>
              <b>Valori nutrizionali.</b> Non li indichiamo: servono quantità complete e fonti verificate.
            </p>
            {r.allergeni && (
              <p style={{ marginTop: 6 }}>
                <b>Allergeni.</b> {r.allergeni}
              </p>
            )}
            <p style={{ marginTop: 6 }}>Controlla sempre le etichette.</p>
            <p style={{ marginTop: 10 }}>
              <a href={r.url} target="_blank" rel="noopener noreferrer">
                Ricetta completa su The Wellness Table
              </a>
            </p>
          </div>
        </div>
      </div>
    </>
  )
}

/** Cook Mode: un passaggio alla volta, leggibile con il telefono appoggiato in cucina. */
function PassoPasso({ passi }: { passi: string[] }) {
  const [i, setI] = useState(0)
  return (
    <section className="passi" aria-labelledby="passi-titolo">
      <h3 id="passi-titolo">Passo per passo</h3>
      <div className="passo" aria-live="polite">
        <p className="sm">
          Passaggio {i + 1} di {passi.length}
        </p>
        <p style={{ fontSize: 20, marginTop: 4 }}>{passi[i]}</p>
      </div>
      <div className="row">
        <button className="alt" disabled={i === 0} onClick={() => setI(i - 1)}>
          Indietro
        </button>
        {i + 1 < passi.length ? (
          <button className="go" onClick={() => setI(i + 1)}>
            Passaggio successivo
          </button>
        ) : (
          <button className="alt" onClick={() => setI(0)}>
            Ricomincia
          </button>
        )}
      </div>
      <details>
        <summary>Tutti i passaggi</summary>
        <ol>
          {passi.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ol>
      </details>
    </section>
  )
}
