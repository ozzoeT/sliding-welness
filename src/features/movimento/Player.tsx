import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { useReducedMotion } from 'motion/react'
import { CLIENTE } from '../../data/persone'
import { ESERCIZI, PERCEZIONI, giriDi, type Percezione } from '../../data/esercizi'
import { useStore } from '../../state/store'
import { FiguraSvg } from '../../ui/Figura'

interface Props {
  aperto: boolean
  /** Videochiamata simulata invece della sessione da sola. */
  live: boolean
  chiudi: () => void
  /** Il telefono: il lettore si apre lì dentro, come nel prototipo. */
  contenitore: RefObject<HTMLElement | null>
}

export function Player({ aperto, live, chiudi, contenitore }: Props) {
  return (
    <Dialog.Root
      open={aperto}
      onOpenChange={(o) => !o && chiudi()}
      modal="trap-focus"
      disablePointerDismissal
    >
      <Dialog.Portal container={contenitore}>
        <Dialog.Popup className="lettore" aria-label={live ? 'Videochiamata con Daniela' : 'Sessione a casa'}>
          {aperto && <Sessione live={live} chiudi={chiudi} />}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Sessione({ live, chiudi }: { live: boolean; chiudi: () => void }) {
  const { s, fai } = useStore()
  const giri = giriDi(s.versioneScheda)
  // La sequenza ripete la scheda tante volte quanti sono i giri della versione scelta.
  const seq = useMemo(
    () => Array.from({ length: s.casa.esercizi.length * giri }, (_, i) => s.casa.esercizi[i % s.casa.esercizi.length]),
    [s.casa.esercizi, giri],
  )
  const [i, setI] = useState(0)
  const [resto, setResto] = useState(ESERCIZI[seq[0]].secondi)
  const [pausa, setPausa] = useState(false)
  const [fine, setFine] = useState(false)
  const [mic, setMic] = useState(true)
  const [cam, setCam] = useState(true)
  const titolo = useRef<HTMLHeadingElement>(null)

  const avanti = () => {
    if (i + 1 < seq.length) {
      setI(i + 1)
      setResto(ESERCIZI[seq[i + 1]].secondi)
    } else setFine(true)
  }

  // Conto alla rovescia: un secondo alla volta, fermo in pausa.
  useEffect(() => {
    if (pausa || fine) return
    if (resto <= 0) {
      avanti()
      return
    }
    const t = window.setTimeout(() => setResto((r) => r - 1), 1000)
    return () => clearTimeout(t)
  })

  useEffect(() => {
    titolo.current?.focus()
  }, [fine])

  const salva = (percezione: Percezione | null, fastidio: boolean) => {
    fai({
      tipo: 'salvaSessione',
      fatti: fine ? seq.length : i,
      percezione,
      fastidio,
      esercizioFastidio: fastidio && !fine ? seq[i] : null,
    })
    chiudi()
  }

  const e = ESERCIZI[seq[i]]
  const n = s.casa.esercizi.length

  return (
    <>
      <div className={`video${live ? ' live' : ''}`}>
        <Movimento esercizio={seq[i]} fermo={pausa || fine} />
        <span className="video-nota">{live ? 'Videochiamata simulata' : 'Qui andrà il video di Daniela'}</span>
        {live && (
          <div className="riquadri" aria-hidden="true">
            <div>
              D<span>Daniela</span>
            </div>
            <div>
              {CLIENTE.iniziale}
              <span>{cam ? 'Tu' : 'Video off'}</span>
            </div>
          </div>
        )}
      </div>
      <div className="corpo">
        {fine ? (
          <>
            <div>
              <p className="sm">Sessione completata</p>
              <h2 ref={titolo} tabIndex={-1} className="titolo-schermata">
                Com’è andata?
              </h2>
            </div>
            <div className="opzioni">
              {PERCEZIONI.map((p) => (
                <button key={p} onClick={() => salva(p, false)}>
                  {p[0].toUpperCase() + p.slice(1)}
                </button>
              ))}
              <button onClick={() => salva(null, true)}>Ho sentito un fastidio</button>
            </div>
            <p className="sm">La risposta arriva a Daniela, che adatta la scheda.</p>
          </>
        ) : (
          <>
            <div className="segmenti" aria-hidden="true">
              {seq.map((_, j) => (
                <i key={j} className={j <= i ? 'f' : ''} />
              ))}
            </div>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <div style={{ flex: 1 }}>
                <p className="sm">
                  Esercizio {(i % n) + 1} di {n}
                  {giri > 1 && ` · giro ${Math.floor(i / n) + 1} di ${giri}`}
                </p>
                <h2 ref={titolo} tabIndex={-1} style={{ fontSize: 28, marginTop: 4 }}>
                  {e.nome}
                </h2>
              </div>
              <div className="timer" role="timer" aria-label={`${resto} secondi`}>
                {resto}
              </div>
            </div>
            <p style={{ fontSize: 18 }}>{e.istruzione}</p>
            <div className="row">
              <button className="go" onClick={avanti}>
                {i + 1 < seq.length ? 'Prossimo' : 'Termina'}
              </button>
              <button className="alt" aria-pressed={pausa} onClick={() => setPausa(!pausa)}>
                {pausa ? 'Riprendi' : 'Pausa'}
              </button>
              {live && (
                <>
                  <button className="alt" onClick={() => setMic(!mic)}>
                    {mic ? 'Disattiva microfono' : 'Attiva microfono'}
                  </button>
                  <button className="alt" onClick={() => setCam(!cam)}>
                    {cam ? 'Spegni video' : 'Accendi video'}
                  </button>
                </>
              )}
              <Dialog.Close className="alt">Esci</Dialog.Close>
            </div>
            <p className="sm">Se senti dolore, fermati. Se lo segnali, Daniela lo vede subito.</p>
            <button className="alt" onClick={() => salva(null, true)}>
              Sento un fastidio
            </button>
          </>
        )}
      </div>
    </>
  )
}

/** Figura che oscilla tra le due pose, lenta come il respiro. Ferma con movimento ridotto. */
function Movimento({ esercizio, fermo }: { esercizio: number; fermo: boolean }) {
  const ridotto = useReducedMotion() ?? false
  const [t, setT] = useState(1)
  useEffect(() => {
    if (ridotto || fermo) return
    let id = 0
    let fase = 0
    let prima = performance.now()
    let ultimo = 0
    const giro = (ora: number) => {
      fase += Math.min(ora - prima, 60)
      prima = ora
      if (ora - ultimo > 33) {
        ultimo = ora
        setT((1 - Math.cos(fase / 900)) / 2)
      }
      id = requestAnimationFrame(giro)
    }
    id = requestAnimationFrame(giro)
    return () => cancelAnimationFrame(id)
  }, [ridotto, fermo, esercizio])
  return (
    <svg viewBox="0 0 360 220" aria-hidden="true">
      <FiguraSvg esercizio={esercizio} t={ridotto ? 1 : t} />
    </svg>
  )
}
