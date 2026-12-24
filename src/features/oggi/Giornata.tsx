import { giriDi, minuti } from '../../data/esercizi'
import { prossimiOrari } from '../../data/orari'
import { sessioneDiOggi } from '../../state/stato'
import { useStore } from '../../state/store'

/** La Home sotto il gesto: messaggio di Daniela, scheda, prossima lezione, bussola. */
export function Giornata() {
  const { s, fai } = useStore()
  const orari = prossimiOrari()
  const lezione = [...s.prenotazioni].sort((a, b) => a.orario.localeCompare(b.orario))[0]
  const quando = lezione && (orari.find((o) => o.id === lezione.orario)?.etichetta ?? lezione.orario)
  const min = minuti(s.casa.esercizi, giriDi(s.versioneScheda))

  const scheda = s.casa.inPausa
    ? 'In pausa: senti Daniela prima di riprendere'
    : sessioneDiOggi(s)
      ? 'Fatta oggi'
      : `${s.casa.nuova ? 'Nuova da Daniela. ' : ''}${s.casa.esercizi.length} esercizi, circa ${min} min`

  const righe = [
    { titolo: 'La scheda di oggi', testo: scheda, apri: () => fai({ tipo: 'sezione', sezione: 'movimento' }) },
    {
      titolo: 'La prossima lezione',
      testo: lezione
        ? `${quando}. ${lezione.stato === 'confermata' ? 'Confermata' : 'In attesa di conferma'}`
        : 'Non ancora prenotata. Scegli un orario',
      apri: () => fai({ tipo: 'sezione', sezione: 'movimento' }),
    },
    {
      titolo: 'La tua bussola',
      testo: s.bussola.completata ? 'Rivedi la tua sintesi' : 'Un’area e tre elementi, per trovare il tuo Punto A',
      apri: () => fai({ tipo: 'bussolaApri' }),
    },
  ] as const

  return (
    <section aria-labelledby="giornata-titolo">
      <div className="note">
        <p className="sm">Daniela ti scrive</p>
        <p>{s.messaggio}</p>
      </div>
      <h3 id="giornata-titolo" style={{ margin: '22px 0 8px', fontSize: 21 }}>
        La tua giornata
      </h3>
      <ul className="giornata">
        {righe.map((r) => (
          <li key={r.titolo}>
            <button onClick={r.apri}>
              <span>
                <b>{r.titolo}</b>
                <span className="sm">{r.testo}</span>
              </span>
              <span aria-hidden="true">›</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
