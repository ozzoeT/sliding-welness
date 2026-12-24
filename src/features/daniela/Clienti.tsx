import { useEffect, useRef, type ReactNode } from 'react'
import { PERCORSO } from '../../data/orari'
import { AGENDA_OGGI, ALTRI_CLIENTI, CLIENTE } from '../../data/persone'
import { avvisoGiulia } from '../../state/daniela'
import { useStore } from '../../state/store'

interface Riga {
  nome: string
  percorso: string
  avviso?: string
}

/** Le persone che Daniela segue. La pagina di Giulia è viva, le altre sono profili di esempio. */
export function Clienti({ zona, giulia }: { zona: { id: string; className: string }; giulia: ReactNode }) {
  const { s, fai } = useStore()
  const aperto = s.cliente
  const titolo = useRef<HTMLHeadingElement>(null)
  const prima = useRef(aperto)

  // Aprendo una persona il focus va al suo nome; tornando indietro, alla sua riga.
  useEffect(() => {
    if (prima.current === aperto) return
    const da = prima.current
    prima.current = aperto
    if (aperto) titolo.current?.focus({ preventScroll: true })
    else document.querySelector<HTMLElement>(`[data-cliente="${da}"]`)?.focus()
  }, [aperto])

  const tutte: Riga[] = [
    {
      nome: CLIENTE.nome,
      percorso: `${PERCORSO.nome}, ${PERCORSO.fatte} lezioni su ${PERCORSO.lezioni}`,
      avviso: avvisoGiulia(s),
    },
    ...ALTRI_CLIENTI,
  ]
  const oggi = (nome: string) => AGENDA_OGGI.find((x) => x.nome === nome)?.ora
  const elenco = (righe: Riga[], nome: string) => (
    <ul className="giornata" aria-label={nome}>
      {righe.map((c) => (
        <li key={c.nome}>
          <button data-cliente={c.nome} onClick={() => fai({ tipo: 'cliente', nome: c.nome })}>
            <span className="iniziale" aria-hidden="true">
              {c.nome[0]}
            </span>
            <span className="chi">
              <b>{c.nome}</b>
              <span className="sm">{c.percorso}</span>
              {c.avviso && <span className="tag">{c.avviso}</span>}
            </span>
            {oggi(c.nome) && <span className="sm">Oggi {oggi(c.nome)}</span>}
            <span className="freccia" aria-hidden="true">
              ›
            </span>
          </button>
        </li>
      ))}
    </ul>
  )

  const altro = ALTRI_CLIENTI.find((c) => c.nome === aperto)
  const posto = s.riempiti.find((r) => r.nome === aperto)
  const persona = tutte.find((c) => c.nome === aperto)

  return (
    <>
      <div className="corpo" hidden={!!aperto}>
        <div>
          <h2 style={{ fontSize: 28 }}>I tuoi clienti</h2>
          <p className="sm">{tutte.length} persone di esempio. Tocca un nome per aprire la sua pagina.</p>
        </div>
        <div {...zona} className={`${zona.className} duo`}>
          <div>
            <h3 style={{ fontSize: 21, marginBottom: 8 }}>Da guardare per primi</h3>
            {elenco(
              tutte.filter((c) => c.avviso),
              'Da guardare per primi',
            )}
          </div>
          <div>
            <h3 style={{ fontSize: 21, marginBottom: 8 }}>Tutto in ordine</h3>
            {elenco(
              tutte.filter((c) => !c.avviso),
              'Tutto in ordine',
            )}
          </div>
        </div>
      </div>

      {persona && (
        <div className="corpo" style={{ paddingBottom: 0 }}>
          <button className="alt" style={{ justifySelf: 'start' }} onClick={() => fai({ tipo: 'cliente', nome: null })}>
            ← Clienti
          </button>
          <div>
            <h2 ref={titolo} tabIndex={-1} style={{ fontSize: 28 }}>
              {persona.nome}
            </h2>
            <p className="sm">{persona.percorso}</p>
          </div>
        </div>
      )}
      {altro && (
        <div className="corpo">
          <div className="note">
            {altro.righe.map((r, i) => (
              <p key={r} style={{ marginTop: i ? 8 : 0 }}>
                {r}
              </p>
            ))}
            {oggi(altro.nome) && <p style={{ marginTop: 8 }}>Vi vedete oggi alle {oggi(altro.nome)}.</p>}
            {posto && <p style={{ marginTop: 8 }}>Ha preso il posto di {posto.etichetta}.</p>}
          </div>
          <p className="sm">
            Profilo di esempio. Nella demo la pagina completa, con sessioni a casa, scheda e messaggi, è quella di {CLIENTE.nome}.
          </p>
        </div>
      )}
      {/* Sempre montata: una bozza a metà non si perde passando a un'altra persona. */}
      <div className="corpo duo" hidden={aperto !== CLIENTE.nome}>
        {giulia}
      </div>
    </>
  )
}
