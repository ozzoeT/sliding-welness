import { useEffect, useRef } from 'react'
import { GUIDA } from '../../data/guida'
import { useStore } from '../../state/store'

/** Il passo corrente, sempre visibile sopra i tab. Non blocca il resto: Daniela può toccare e provare. */
export function PassoGuidato() {
  const { s, fai } = useStore()
  const n = s.guida
  const titolo = useRef<HTMLHeadingElement>(null)
  const prima = useRef(n)

  useEffect(() => {
    if (prima.current === n) return
    prima.current = n
    if (n === null) {
      document.querySelector<HTMLElement>('.studio .nav [aria-current]')?.focus()
      return
    }
    titolo.current?.focus({ preventScroll: true })
  }, [n])

  if (n === null) return null
  const p = GUIDA[n]
  const ultimo = n === GUIDA.length - 1
  return (
    <section className="passo-guida" aria-label="Percorso guidato">
      <h3 ref={titolo} tabIndex={-1}>
        {p.titolo}
      </h3>
      <button className="chiudi" aria-label="Chiudi la guida" onClick={() => fai({ tipo: 'guida', passo: null })}>
        ×
      </button>
      <p>{p.testo}</p>
      <div className="row">
        <span className="sm">
          Guida, {n + 1} di {GUIDA.length}
        </span>
        {n > 0 && (
          <button className="alt" onClick={() => fai({ tipo: 'guida', passo: n - 1 })}>
            Indietro
          </button>
        )}
        <button className="go" onClick={() => fai({ tipo: 'guida', passo: ultimo ? null : n + 1 })}>
          {ultimo ? 'Ho capito' : 'Avanti'}
        </button>
      </div>
    </section>
  )
}

export function ComeFunziona() {
  const { fai } = useStore()
  return (
    <>
      <div>
        <h2 style={{ fontSize: 28 }}>Come funziona</h2>
        <p style={{ marginTop: 6 }}>Sei passi, sulle tue schermate vere.</p>
      </div>
      <button className="go" onClick={() => fai({ tipo: 'guida', passo: 0 })}>
        Inizia il percorso guidato
      </button>
      <ol className="come-funziona">
        {GUIDA.map((p, i) => (
          <li key={p.zona}>
            <span>
              <b>{p.titolo}</b>
              <span className="sm">{p.testo}</span>
            </span>
            <button className="alt" aria-label={`Mostrami: ${p.titolo}`} onClick={() => fai({ tipo: 'guida', passo: i })}>
              Mostrami
            </button>
          </li>
        ))}
      </ol>
      <div className="note">
        <h3>Cosa non vedi</h3>
        <p style={{ marginTop: 6 }}>
          I check-in che Giulia non condivide, i suoi appunti sulle ricette, la bussola finché non chiede la Sessione 0. Decide
          lei.
        </p>
      </div>
    </>
  )
}
