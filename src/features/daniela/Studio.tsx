import { CLIENTE } from '../../data/persone'
import { condivisoConDaniela } from '../../state/stato'
import { useStore } from '../../state/store'

export function Studio() {
  const { s } = useStore()
  const c = condivisoConDaniela(s)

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
            <b>2</b>
            <span>nuove prenotazioni</span>
          </div>
          <div>
            <b>1</b>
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
          {c ? (
            <>
              <p style={{ marginTop: 8 }}>
                Oggi si sente {c.stato} e ha bisogno di {c.bisogno}.
              </p>
              <p style={{ marginTop: 8 }}>Ha fatto «{c.gesto}».</p>
            </>
          ) : (
            <p style={{ marginTop: 8 }}>Oggi non ha condiviso il check-in.</p>
          )}
        </div>
        <p className="sm">
          Grafico delle sessioni a casa, scheda componibile, messaggi e posti liberi arrivano nelle prossime tappe.
        </p>
      </div>
    </section>
  )
}
