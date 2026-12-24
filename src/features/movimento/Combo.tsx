import { useEffect, useRef, useState } from 'react'
import { ALLESTIMENTI, ATTIVITA, DURATE, giorniLab, MOMENTI, nomeGiornoLab, SALE } from '../../data/combo'
import { benesserePronto, comboPronta, ore, prezzoSala, riepilogoCombo, salaPronta } from '../../state/combo'
import { useStore } from '../../state/store'
import './combo.css'

type Passo = 1 | 2 | 3

/** Work & Wellness: sala, attività e doccia in una sola richiesta. Una decisione per schermata. */
export function Combo({ chiudi }: { chiudi: () => void }) {
  const { s, fai } = useStore()
  const c = s.combo
  const [scelto, setPasso] = useState<Passo>(1)
  // Inviata: si vede solo il riepilogo. Se la demo riparte a metà, si torna al primo passaggio possibile.
  const passo: Passo = c.stato ? 3 : scelto > 1 && !salaPronta(c) ? 1 : scelto === 3 && !comboPronta(c) ? 2 : scelto
  const titolo = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    titolo.current?.closest('.telefono')?.scrollIntoView({ block: 'start' })
    titolo.current?.focus({ preventScroll: true })
  }, [passo, c.stato])

  const testa = (sopra: string, testo: string, sotto: string) => (
    <>
      <button className="alt torna" onClick={chiudi}>
        ← Movimento
      </button>
      <div>
        <p className="sm">{sopra}</p>
        <h2 ref={titolo} tabIndex={-1} className="titolo-schermata">
          {testo}
        </h2>
        <p className="sm" style={{ marginTop: 6 }}>
          {sotto}
        </p>
      </div>
    </>
  )

  if (passo === 1) {
    const prezzo = (sala: string) => {
      const p = prezzoSala({ ...c, sala })
      return p === null ? 'su preventivo' : `${p} € + IVA`
    }
    return (
      <>
        {testa('Work & Wellness · 1 di 3', 'Dove lavori?', 'Scegli lo spazio che ti serve. I prezzi sono quelli del listino del Lab.')}
        <fieldset className="scelta tre">
          <legend>Per quanto tempo?</legend>
          {DURATE.map((d) => (
            <label key={d}>
              <input type="radio" name="durata" checked={c.durata === d} onChange={() => fai({ tipo: 'combo', campi: { durata: d } })} />
              <span>
                <b>{ore(d)}</b>
              </span>
            </label>
          ))}
        </fieldset>
        <fieldset className="scelta">
          <legend>Allestimento</legend>
          {ALLESTIMENTI.map((x) => (
            <label key={x.id}>
              <input
                type="radio"
                name="allestimento"
                checked={c.allestimento === x.id}
                onChange={() => fai({ tipo: 'combo', campi: { allestimento: x.id } })}
              />
              <span>
                <b>{x.nome}</b>
                <span className="sm">{x.testo}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <fieldset className="scelta">
          <legend>Sala</legend>
          {SALE.map((x) => (
            <label key={x.id}>
              <input type="radio" name="sala" checked={c.sala === x.id} onChange={() => fai({ tipo: 'combo', campi: { sala: x.id } })} />
              <span>
                <b>{x.nome}</b>
                <span className="sm">
                  {x.stanza}, {x.persone}
                </span>
                <span className="sm">
                  {ore(c.durata)}: {prezzo(x.id)}
                </span>
              </span>
            </label>
          ))}
        </fieldset>
        <fieldset className="scelta due">
          <legend>Giorno (di esempio)</legend>
          {giorniLab().map((g) => (
            <label key={g}>
              <input type="radio" name="giorno" checked={c.giorno === g} onChange={() => fai({ tipo: 'combo', campi: { giorno: g } })} />
              <span>
                <b>{nomeGiornoLab(g)}</b>
              </span>
            </label>
          ))}
        </fieldset>
        <div>
          <button className="go largo" disabled={!salaPronta(c)} onClick={() => setPasso(2)}>
            Continua
          </button>
          {!salaPronta(c) && (
            <p className="sm" style={{ marginTop: 6 }}>
              Scegli una sala e un giorno per continuare.
            </p>
          )}
        </div>
      </>
    )
  }

  if (passo === 2)
    return (
      <>
        {testa('Work & Wellness · 2 di 3', 'E per te?', 'Una o più attività. Il prezzo non è a listino: te lo dice il Lab.')}
        <fieldset className="scelta">
          <legend>Attività</legend>
          {ATTIVITA.map((x) => (
            <label key={x.id}>
              <input type="checkbox" checked={c.attivita.includes(x.id)} onChange={() => fai({ tipo: 'comboAttivita', attivita: x.id })} />
              <span>
                <b>{x.nome}</b>
                <span className="sm">{x.testo}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <fieldset className="scelta tre">
          <legend>Quando?</legend>
          {MOMENTI.map((x) => (
            <label key={x.id}>
              <input type="radio" name="momento" checked={c.momento === x.id} onChange={() => fai({ tipo: 'combo', campi: { momento: x.id } })} />
              <span>
                <b>{x.nome}</b>
              </span>
            </label>
          ))}
        </fieldset>
        <fieldset className="scelta">
          <legend>Poi</legend>
          <label>
            <input type="checkbox" checked={c.doccia} onChange={(e) => fai({ tipo: 'combo', campi: { doccia: e.target.checked } })} />
            <span>
              <b>Doccia privata</b>
              <span className="sm">Su prenotazione, con asciugamano predisposto.</span>
            </span>
          </label>
        </fieldset>
        <div>
          <div className="row">
            <button className="alt" onClick={() => setPasso(1)}>
              Indietro
            </button>
            <button className="go" disabled={!benesserePronto(c)} onClick={() => setPasso(3)}>
              Vedi il riepilogo
            </button>
          </div>
          {!benesserePronto(c) && (
            <p className="sm" style={{ marginTop: 6 }}>
              Scegli almeno un’attività e un momento.
            </p>
          )}
        </div>
      </>
    )

  const r = riepilogoCombo(c)
  if (!r) return null
  return (
    <>
      {testa(
        c.stato ? 'Work & Wellness' : 'Work & Wellness · 3 di 3',
        c.stato === 'confermata' ? 'La tua combo è confermata.' : c.stato ? 'Richiesta inviata.' : 'La tua combo.',
        c.stato === 'confermata'
          ? 'Ci vediamo al Lab. Al resto pensiamo noi.'
          : c.stato
            ? 'Daniela verifica la disponibilità. La conferma arriva qui.'
            : 'È una richiesta di disponibilità, non ancora una prenotazione. Niente parte finché non la invii.',
      )}
      <dl className="riepilogo-combo">
        <div>
          <dt>Giorno</dt>
          <dd>{r.giorno}</dd>
        </div>
        <div>
          <dt>Sala</dt>
          <dd>
            {r.sala}
            <span className="sm">{r.dettagli}</span>
            <b>{r.prezzo}</b>
          </dd>
        </div>
        <div>
          <dt>Attività</dt>
          <dd>
            {r.attivita.join(', ')}
            <span className="sm">{r.momento}</span>
            <b>Prezzo su richiesta</b>
          </dd>
        </div>
        <div>
          <dt>Doccia privata</dt>
          <dd>
            {r.doccia ? 'Sì, con asciugamano' : 'No'}
            {r.doccia && <b>Prezzo su richiesta</b>}
          </dd>
        </div>
      </dl>
      {c.stato ? (
        <button className="alt" onClick={() => fai({ tipo: 'comboAnnulla' })}>
          {c.stato === 'confermata' ? 'Annulla la prenotazione' : 'Annulla la richiesta'}
        </button>
      ) : (
        <div className="row">
          <button className="alt" onClick={() => setPasso(2)}>
            Indietro
          </button>
          <button className="go" onClick={() => fai({ tipo: 'comboInvia' })}>
            Invia la richiesta
          </button>
        </div>
      )}
    </>
  )
}
