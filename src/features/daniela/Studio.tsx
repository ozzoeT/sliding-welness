import { lezioniGruppo, NOMI_FORMULE, POSTI_GRUPPO } from '../../data/formule'
import { prossimiOrari, PERCORSO } from '../../data/orari'
import { AGENDA_OGGI, CLIENTE, DA_RISENTIRE } from '../../data/persone'
import { riepilogoCombo } from '../../state/combo'
import { richiesteInAttesa, riepilogoLezione } from '../../state/daniela'
import { bussolaPerDaniela, postiOccupati } from '../../state/stato'
import { useStore } from '../../state/store'
import { Clienti } from './Clienti'
import { Grafico } from './Grafico'
import { Messaggio } from './Messaggio'
import { PostiLiberi } from './PostiLiberi'
import { SchedaComponibile } from './SchedaComponibile'
import { ComeFunziona, PassoGuidato } from './Guida'
import { GUIDA, type TabDaniela } from '../../data/guida'
import { Icona } from '../../ui/Icona'
import { useEffect, useRef } from 'react'
import './studio.css'

const TAB: { id: TabDaniela; nome: string }[] = [
  { id: 'oggi', nome: 'Oggi' },
  { id: 'clienti', nome: 'Clienti' },
  { id: 'posti', nome: 'Posti' },
  { id: 'guida', nome: 'Come funziona' },
]

export function Studio() {
  const { s, fai } = useStore()
  const orari = prossimiOrari()
  const etichetta = (id: string) => orari.find((o) => o.id === id)?.etichetta ?? id
  const attesa = s.prenotazioni.filter((p) => p.stato === 'richiesta')
  const confermate = s.prenotazioni.filter((p) => p.stato === 'confermata')
  const bussola = bussolaPerDaniela(s)
  const combo = s.combo.stato ? riepilogoCombo(s.combo) : null
  const comboAttesa = s.combo.stato === 'richiesta' ? combo : null
  const gruppi = lezioniGruppo().filter((l) => s.gruppo.includes(l.id))

  const inAttesa = richiesteInAttesa(s)
  const zona = (id: string) => ({ id, className: s.guida !== null && GUIDA[s.guida].zona === id ? 'zona in-guida' : 'zona' })

  const schermo = useRef<HTMLDivElement>(null)
  const passoPrima = useRef(s.guida)
  const vistaPrima = useRef(s.vista)
  // Cambiando tab si parte dall'alto; con la guida, dalla zona che sta spiegando.
  useEffect(() => {
    const guidato = s.guida !== null && (s.guida !== passoPrima.current || s.vista !== vistaPrima.current)
    vistaPrima.current = s.vista
    passoPrima.current = s.guida
    const z = guidato ? document.getElementById(GUIDA[s.guida!].zona) : null
    schermo.current?.scrollTo(0, z ? z.offsetTop - 16 : 0)
  }, [s.tabDaniela, s.cliente, s.guida, s.vista])

  return (
    <section className="app studio" aria-label="Vista di Daniela">
      <div ref={schermo} className="schermo">
        <div className="testa" hidden={s.tabDaniela !== 'oggi'}>
          <div>
            <h2 style={{ fontSize: 28 }}>Ciao Daniela</h2>
            <p>Ecco chi ha bisogno di te oggi</p>
          </div>
          <div className="numeri">
            <div>
              <b>{AGENDA_OGGI.length}</b>
              <span>lezioni oggi</span>
            </div>
            <div>
              <b>{inAttesa}</b>
              <span>da confermare</span>
            </div>
            <div>
              <b>{1 + Number(s.sessione0)}</b>
              <span>Sessioni 0</span>
            </div>
          </div>
        </div>
        <div className="corpo duo" hidden={s.tabDaniela !== 'oggi'}>
          <div className="colonna">
            <div {...zona('z-riepilogo')}>
              <h3 style={{ fontSize: 21 }}>Da vedere prima: {CLIENTE.nome}</h3>
              <p className="sm">
                {PERCORSO.nome}, {PERCORSO.fatte} lezioni su {PERCORSO.lezioni}
              </p>
              <div className="note" role="status" style={{ marginTop: 12 }}>
                <h3>In 20 secondi</h3>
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
              <button className="alt" style={{ marginTop: 12 }} onClick={() => fai({ tipo: 'cliente', nome: CLIENTE.nome })}>
                Apri la pagina di {CLIENTE.nome}
              </button>
              {confermate.map((p) => (
                <p className="riga" key={p.orario}>
                  <span className="tag">Confermata</span> {etichetta(p.orario)}
                </p>
              ))}
              {combo && s.combo.stato === 'confermata' && (
                <p className="riga">
                  <span className="tag">Work &amp; Wellness confermato</span> {combo.giorno}: {combo.sala},{' '}
                  {combo.attivita.join(', ')}
                  {combo.doccia && ', doccia'}
                </p>
              )}
            </div>
          </div>

          <div className="colonna">
            <div {...zona('z-conferme')}>
              <h3 style={{ fontSize: 21 }}>Da confermare</h3>
              {inAttesa === 0 && (
                <p className="sm" style={{ marginTop: 6 }}>
                  Niente in attesa. Le richieste di {CLIENTE.nome} arrivano qui.
                </p>
              )}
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
                {comboAttesa && (
                  <li className="con-bussola">
                    <span>
                      <span className="tag">Work &amp; Wellness</span> {CLIENTE.nome}, {comboAttesa.giorno}
                    </span>
                    <button className="go" aria-label="Conferma la combo" onClick={() => fai({ tipo: 'comboConferma' })}>
                      Conferma
                    </button>
                    <dl className="bussola-daniela" aria-label={`Combo di ${CLIENTE.nome}`}>
                      <dt>Sala</dt>
                      <dd>
                        {comboAttesa.sala}. {comboAttesa.dettagli}. {comboAttesa.prezzo}
                      </dd>
                      <dt>Attività</dt>
                      <dd>
                        {comboAttesa.attivita.join(', ')}. {comboAttesa.momento}
                      </dd>
                      <dt>Doccia</dt>
                      <dd>{comboAttesa.doccia ? 'Sì, con asciugamano' : 'No'}</dd>
                    </dl>
                  </li>
                )}
                {gruppi.map((l) => (
                  <li key={l.id}>
                    <span>
                      <span className="tag">Reformer in piccolo gruppo</span> {CLIENTE.nome}, {l.etichetta}
                      <br />
                      <span className="sm">
                        Con {l.iscritti.join(', ')}: {postiOccupati(s, l)} posti su {POSTI_GRUPPO}
                      </span>
                    </span>
                  </li>
                ))}
                {s.formule.map((f) => (
                  <li key={f}>
                    <span>
                      <span className="tag">{NOMI_FORMULE[f]}</span> {CLIENTE.nome} chiede informazioni
                    </span>
                  </li>
                ))}
                {s.sessione0 && (
                  <li className="con-bussola">
                    <span>
                      <span className="tag">Sessione 0</span> {CLIENTE.nome} vuole parlare del percorso
                    </span>
                    {bussola && (
                      <dl className="bussola-daniela" aria-label={`Bussola di ${CLIENTE.nome}`}>
                        <dt>Area</dt>
                        <dd>{bussola.area}</dd>
                        <dt>3 elementi</dt>
                        <dd>{bussola.elementi.join(' · ')}</dd>
                        <dt>Micro-passo</dt>
                        <dd>{bussola.microPasso}</dd>
                        {bussola.obiettivo && (
                          <>
                            <dt>Obiettivo</dt>
                            <dd>«{bussola.obiettivo}»</dd>
                          </>
                        )}
                      </dl>
                    )}
                  </li>
                )}
              </ul>
            </div>
            <div>
              <h3 style={{ fontSize: 21 }}>Oggi al Lab</h3>
              <ul className="lista-righe">
                {AGENDA_OGGI.map((x) => (
                  <li key={x.ora}>
                    <span>
                      <b>{x.ora}</b> {x.nome}
                      <br />
                      <span className="sm">{x.cosa}</span>
                    </span>
                    <button className="alt" aria-label={`Apri ${x.nome}`} onClick={() => fai({ tipo: 'cliente', nome: x.nome })}>
                      Apri
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* I tab restano montati: una bozza a metà non si perde cambiando schermata. */}
        <div hidden={s.tabDaniela !== 'clienti'}>
          <Clienti
            zona={zona('z-clienti')}
            giulia={
              <>
                <div className="colonna">
                  <Grafico />
                  <div {...zona('z-messaggio')}>
                    <Messaggio />
                  </div>
                </div>
                <div className="colonna">
                  <div {...zona('z-scheda')}>
                    {/* La chiave fa ripartire la bozza quando la scheda cambia, anche con «Ricomincia la demo». */}
                    <SchedaComponibile key={s.casa.esercizi.join()} />
                  </div>
                </div>
              </>
            }
          />
        </div>

        <div className="corpo duo" hidden={s.tabDaniela !== 'posti'}>
          <div className="colonna">
            <div {...zona('z-posti')}>
              <h2 style={{ fontSize: 28, marginBottom: 10 }}>Posti liberi</h2>
              <PostiLiberi />
            </div>
          </div>
          <div className="colonna">
            <div>
              <h3 style={{ fontSize: 21 }}>Da risentire</h3>
              <ul className="lista-righe">
                {DA_RISENTIRE.map((x) => (
                  <li key={x.nome}>
                    <span>
                      <b>{x.nome}</b>
                      <br />
                      <span className="sm">{x.nota}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="corpo" hidden={s.tabDaniela !== 'guida'}>
          <ComeFunziona />
        </div>
      </div>

      <PassoGuidato />
      <nav className="nav" aria-label="Sezioni di Daniela">
        {TAB.map((t) => (
          <button
            key={t.id}
            aria-current={s.tabDaniela === t.id ? 'page' : undefined}
            onClick={() => fai({ tipo: 'tabDaniela', tab: t.id })}
          >
            <Icona nome={t.id} />
            {t.nome}
            {t.id === 'oggi' && inAttesa > 0 && (
              <span className="bollo">
                {inAttesa}
                <span className="visually-hidden"> in attesa</span>
              </span>
            )}
          </button>
        ))}
      </nav>
    </section>
  )
}
