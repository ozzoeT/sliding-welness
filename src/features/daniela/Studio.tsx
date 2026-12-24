import { ESERCIZI } from '../../data/esercizi'
import { prossimiOrari } from '../../data/orari'
import { CLIENTE } from '../../data/persone'
import { condivisoConDaniela, sessioneDiOggi, type Stato } from '../../state/stato'
import { useStore } from '../../state/store'

/** Le tre righe da leggere prima della lezione. */
export function riepilogoLezione(s: Stato): string[] {
  const c = condivisoConDaniela(s)
  const h = sessioneDiOggi(s)
  const righe = [c ? `Oggi si sente ${c.stato} e ha bisogno di ${c.bisogno}. Ha fatto «${c.gesto}».` : 'Oggi non ha condiviso il check-in.']
  if (!h) return [...righe, 'Non ha ancora fatto la scheda a casa.', 'Chiedile se ha trovato il tempo.']
  righe.push(
    `A casa: versione ${h.versione}, ${h.fatti} esercizi su ${h.totale}${h.percezione ? `, sessione ${h.percezione}` : ''}.`,
  )
  if (h.fastidio)
    righe.push(
      `Ha segnalato un fastidio${h.esercizioFastidio !== null ? ` in «${ESERCIZI[h.esercizioFastidio].nome}»` : ''}: parti da lì. La scheda è in pausa.`,
    )
  else if (h.percezione === 'faticosa') righe.push('Valuta una scheda più corta.')
  else if (h.percezione === 'leggera') righe.push('Puoi aggiungere un esercizio.')
  else righe.push('Il carico va bene, puoi mantenerlo.')
  return righe
}

export function Studio() {
  const { s, fai } = useStore()
  const orari = prossimiOrari()
  const etichetta = (id: string) => orari.find((o) => o.id === id)?.etichetta ?? id
  const attesa = s.prenotazioni.filter((p) => p.stato === 'richiesta')

  return (
    <section className="app studio" aria-label="Vista di Daniela">
      <div className="testa">
        <div>
          <h2 style={{ fontSize: 28 }}>Ciao Daniela</h2>
          <p>Ecco chi ha bisogno di te oggi</p>
        </div>
        <div className="numeri">
          <div>
            <b>4</b>
            <span>lezioni oggi</span>
          </div>
          <div>
            <b>{2 + s.prenotazioni.length}</b>
            <span>nuove prenotazioni</span>
          </div>
          <div>
            <b>{1 + Number(s.sessione0)}</b>
            <span>Sessioni 0 richieste</span>
          </div>
        </div>
      </div>
      <div className="corpo">
        <div>
          <h3 style={{ fontSize: 21 }}>{CLIENTE.nome}</h3>
          <p className="sm">Reformer, 5 lezioni su 8</p>
        </div>
        <div className="note" role="status">
          <h3>Prima della lezione, in 20 secondi</h3>
          {riepilogoLezione(s).map((r) => (
            <p key={r} style={{ marginTop: 8 }}>
              {r}
            </p>
          ))}
          {s.casa.inPausa && (
            <button className="go" style={{ marginTop: 12 }} onClick={() => fai({ tipo: 'riattiva' })}>
              Riattiva la scheda
            </button>
          )}
        </div>

        {(attesa.length > 0 || s.sessione0) && (
          <div>
            <h3 style={{ fontSize: 21 }}>Da confermare</h3>
            <ul className="lista-righe">
              {attesa.map((p) => (
                <li key={p.orario}>
                  <span>
                    <span className="tag">Reformer 1:1</span> {CLIENTE.nome}, {etichetta(p.orario)}
                  </span>
                  <button className="go" onClick={() => fai({ tipo: 'conferma', orario: p.orario })}>
                    Conferma
                  </button>
                </li>
              ))}
              {s.sessione0 && (
                <li>
                  <span>
                    <span className="tag">Sessione 0</span> {CLIENTE.nome} vuole parlare del percorso
                  </span>
                </li>
              )}
            </ul>
          </div>
        )}
        <p className="sm">Grafico delle sessioni a casa, scheda componibile, messaggi e posti liberi arrivano nella tappa 4.</p>
      </div>
    </section>
  )
}
