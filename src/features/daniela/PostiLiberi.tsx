import { candidateLibere } from '../../state/posti'
import { useStore } from '../../state/store'

/** Posti che si liberano: proposti prima a chi ha lezioni in scadenza, poi alla persona successiva. */
export function PostiLiberi() {
  const { s, fai } = useStore()
  const libere = candidateLibere(s.riempiti.map((r) => r.nome))

  return (
    <div>
      <label className="spunta">
        <input type="checkbox" checked={s.autoProposta} onChange={() => fai({ tipo: 'autoProposta' })} />
        Proponi da solo i posti che si liberano
      </label>
      {s.riempiti.map((r) => (
        <p className="riga" key={r.etichetta + r.nome}>
          <span className="tag">Posto riempito</span> {r.nome}, {r.etichetta}
        </p>
      ))}
      {s.postiLiberi.map((p) => {
        const n = libere.length ? p.propostoA : 0
        const ora = libere[n - 1]
        const dopo = libere[n]
        return (
          <div className="note" key={p.id} style={{ marginBottom: 14 }}>
            <p className="tag">Posto libero {p.etichetta}</p>
            <ol className="candidate">
              {libere.map((c, j) => (
                <li key={c.nome} className={n === j + 1 ? 'on' : ''} aria-current={n === j + 1 ? 'step' : undefined}>
                  {c.nome}: {c.nota}
                </li>
              ))}
            </ol>
            {ora ? (
              <>
                <p className="sm" style={{ marginBottom: 10 }}>
                  Proposto a {ora.nome}.{dopo && ` Senza risposta entro 2 ore, passa a ${dopo.nome}.`}
                </p>
                <div className="row">
                  <button className="go" onClick={() => fai({ tipo: 'accetta', posto: p.id })}>
                    Simula il sì di {ora.nome}
                  </button>
                  {dopo && (
                    <button className="alt" onClick={() => fai({ tipo: 'proponi', posto: p.id })}>
                      Passa a {dopo.nome}
                    </button>
                  )}
                </div>
              </>
            ) : libere.length ? (
              <button className="go" onClick={() => fai({ tipo: 'proponi', posto: p.id })}>
                Proponi a {libere[0].nome}
              </button>
            ) : (
              <p className="sm">Nessun altro in lista.</p>
            )}
          </div>
        )
      })}
    </div>
  )
}
