import { useState, type CSSProperties } from 'react'
import { ESERCIZI } from '../../data/esercizi'
import { dataBreve } from '../../state/daniela'
import { useStore } from '../../state/store'

/** Sessioni a casa: quota di esercizi fatti e fastidi. Ispirato a PhysiApp. */
export function Grafico() {
  const { s } = useStore()
  const h = s.sessioni.slice(-8)
  const [scelta, setScelta] = useState<number | null>(null)
  const sel = Math.min(scelta ?? h.length - 1, h.length - 1)
  const x = h[sel]
  const complete = h.filter((v) => v.fatti >= v.totale).length
  const fastidi = h.filter((v) => v.fastidio).length

  return (
    <div>
      <h3>
        {complete} sessioni complete su {h.length}, fastidio in {fastidi}
      </h3>
      <p className="sm">Quota di esercizi completati a casa. Tocca una sessione.</p>
      <div className="grafico" style={{ '--n': h.length } as CSSProperties}>
        {h.map((v, i) => {
          const data = dataBreve(v.giorniFa)
          return (
            <button
              key={i}
              aria-pressed={i === sel}
              aria-label={`${data}: ${v.fatti} esercizi su ${v.totale}${v.fastidio ? ', fastidio segnalato' : ''}`}
              onClick={() => setScelta(i)}
            >
              <u>
                <i style={{ height: `${(v.fatti / v.totale) * 100}%` }} />
              </u>
              <span>{data}</span>
              {v.fastidio ? <em aria-hidden="true">!</em> : <span />}
            </button>
          )
        })}
      </div>
      <p style={{ marginTop: 6 }} role="status">
        <b>{dataBreve(x.giorniFa)}</b>: {x.fatti} {x.fatti === 1 ? 'esercizio' : 'esercizi'} su {x.totale}, versione {x.versione}
        {x.fastidio
          ? `, fastidio ${x.esercizioFastidio !== null ? `in «${ESERCIZI[x.esercizioFastidio].nome}»` : 'senza esercizio indicato'}`
          : x.percezione
            ? `, sessione ${x.percezione}`
            : ''}
      </p>
    </div>
  )
}
