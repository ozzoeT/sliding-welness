import { useEffect, useRef, useState } from 'react'
import { RICETTE } from '../../data/ricette'
import { useStore } from '../../state/store'
import { ListaSpesa } from './ListaSpesa'
import { RicettaViva } from './RicettaViva'
import './tavola.css'

export function Tavola() {
  const { s } = useStore()
  const [aperta, setAperta] = useState<string | null>(null)
  const titolo = useRef<HTMLHeadingElement>(null)
  const ritorno = useRef<string | null>(null)
  const primo = useRef(true)

  // Tornando all'elenco, il focus va sul pulsante della ricetta appena chiusa.
  useEffect(() => {
    if (primo.current) {
      primo.current = false
      return
    }
    if (aperta) return
    const id = ritorno.current
    ;(document.querySelector(`[data-ricetta="${id}"]`) as HTMLElement | null)?.focus()
  }, [aperta])

  const r = RICETTE.find((x) => x.id === aperta)
  if (r)
    return (
      <RicettaViva
        ricetta={r}
        chiudi={() => {
          ritorno.current = r.id
          setAperta(null)
        }}
      />
    )

  return (
    <>
      <div>
        <h2 ref={titolo} style={{ fontSize: 28 }}>
          La tua tavola
        </h2>
        <p className="sm">Ricette di Daniela da The Wellness Table</p>
      </div>
      <div className="duo">
        <div className="colonna">
          <ul className="ricette">
            {RICETTE.map((x) => (
              <li key={x.id}>
                <p className="sm">
                  {x.numero} · {x.info.join(' · ')}
                </p>
                <h3>{x.titolo}</h3>
                <p className="sm" style={{ margin: '4px 0 10px' }}>
                  {x.ingredienti
                    .filter((i) => i.reparto)
                    .slice(0, 4)
                    .map((i) => i.perSpesa ?? i.nome)
                    .join(', ')}
                </p>
                <div className="row">
                  <button className="alt" data-ricetta={x.id} onClick={() => setAperta(x.id)}>
                    Apri la ricetta
                  </button>
                  {s.spesa.includes(x.id) && <span className="tag">Nella spesa</span>}
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="colonna">
          <ListaSpesa />
          <p className="sm avvertenza">
            Educazione alimentare, non attività sanitaria: nessuna diagnosi né piano alimentare. Le quantità sono indicative. Per
            allergie, intolleranze o condizioni cliniche senti il tuo medico.
          </p>
        </div>
      </div>
    </>
  )
}
