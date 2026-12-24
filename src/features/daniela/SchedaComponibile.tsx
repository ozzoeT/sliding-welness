import { useState } from 'react'
import { ESERCIZI, VERSIONI, minuti } from '../../data/esercizi'
import { CLIENTE } from '../../data/persone'
import { daRivedere } from '../../state/daniela'
import { useStore } from '../../state/store'
import { Miniatura } from '../../ui/Figura'

/** Daniela compone una scheda sola; le tre versioni si ricavano dai giri. */
export function SchedaComponibile() {
  const { s, fai } = useStore()
  const [bozza, setBozza] = useState<number[]>(s.casa.esercizi)
  const uguale = bozza.join() === s.casa.esercizi.join()
  const tocca = (i: number) => setBozza((b) => (b.includes(i) ? b.filter((x) => x !== i) : [...b, i]))
  const avvisi = daRivedere(s.sessioni, bozza)

  return (
    <div>
      <h3>La sua scheda a casa</h3>
      {avvisi.map((a) => (
        <div className="note" key={a.esercizio} style={{ marginTop: 10 }}>
          <p>
            «{ESERCIZI[a.esercizio].nome}» ha dato fastidio {a.volte} volte.
          </p>
          <button className="alt" style={{ marginTop: 10 }} onClick={() => tocca(a.esercizio)}>
            Togli «{ESERCIZI[a.esercizio].nome}» dalla scheda
          </button>
        </div>
      ))}
      <div className="scegli" role="group" aria-label="Esercizi della scheda">
        {ESERCIZI.map((e) => {
          const n = bozza.indexOf(e.id)
          return (
            <button key={e.id} aria-pressed={n >= 0} onClick={() => tocca(e.id)}>
              <Miniatura esercizio={e.id} />
              {n >= 0 && `${n + 1}. `}
              {e.nome}
            </button>
          )
        })}
      </div>
      <button className="go" disabled={!bozza.length} onClick={() => fai({ tipo: 'inviaScheda', esercizi: bozza })}>
        {s.casa.inPausa ? 'Invia e riattiva la scheda' : `Invia la scheda a ${CLIENTE.nome}`}
      </button>
      <p className="sm" role="status" style={{ marginTop: 6 }}>
        {s.casa.nuova && uguale
          ? `Inviata. ${CLIENTE.nome} la vede in Movimento.`
          : bozza.length
            ? `${bozza.length} esercizi: ${VERSIONI.map((v) => `${v.nome.toLowerCase()} ${minuti(bozza, v.giri)} min`).join(', ')}`
            : 'Scegli almeno un esercizio.'}
      </p>
    </div>
  )
}
