import { useState } from 'react'
import { listaSpesa, testoSpesa } from '../../state/tavola'
import { useStore } from '../../state/store'

/** Spesa per reparti, come «Smart Shopping» del blog: si spunta ciò che è già nel carrello. */
export function ListaSpesa() {
  const { s, fai } = useStore()
  const [esito, setEsito] = useState('')
  const reparti = listaSpesa(s.spesa, s.dosi)
  const testo = testoSpesa(reparti, s.presi)

  return (
    <section className="note" aria-labelledby="spesa-titolo">
      <h3 id="spesa-titolo">Lista della spesa</h3>
      {!reparti.length ? (
        <p style={{ marginTop: 6 }}>Apri una ricetta e aggiungila: la lista si compone da sola, divisa per reparti.</p>
      ) : (
        <>
          {reparti.map((r) => (
            <fieldset className="reparto" key={r.reparto}>
              <legend>{r.reparto}</legend>
              {r.voci.map((v) => (
                <label className="voce" key={v.chiave}>
                  <input type="checkbox" checked={s.presi.includes(v.chiave)} onChange={() => fai({ tipo: 'preso', chiave: v.chiave })} />
                  <span>
                    {v.nome} <b>{v.quantita}</b>
                    {v.dove.length > 0 && <span className="sm"> · {v.dove.join('; ')}</span>}
                  </span>
                </label>
              ))}
            </fieldset>
          ))}
          <div className="row" style={{ marginTop: 12 }}>
            <button
              className="go"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(testo)
                  setEsito('Lista copiata. Restano solo le cose da prendere.')
                } catch {
                  setEsito('Non riesco a copiare da questo browser.')
                }
              }}
            >
              Copia la lista
            </button>
            <a className="alt bottone" href={`https://wa.me/?text=${encodeURIComponent(testo)}`} target="_blank" rel="noopener noreferrer">
              Invia su WhatsApp
            </a>
          </div>
          <p className="sm" role="status" style={{ marginTop: 6 }}>
            {esito}
          </p>
        </>
      )}
    </section>
  )
}
