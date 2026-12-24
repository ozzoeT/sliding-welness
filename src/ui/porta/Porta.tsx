import { useEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { creaVetro, disegna, impostaColori, type Vetro } from './shader'
import './porta.css'

/** Curva del prototipo: lenta all'inizio e alla fine, come un respiro. */
const respiro = (k: number) => (1 - Math.cos(Math.PI * k)) / 2

interface Props {
  /** 0 chiusa, 1 aperta. */
  apertura: number
  /** Durata del movimento, in secondi. */
  durata: number
  alta?: boolean
  nascosta?: boolean
  /** Cambia quando cambia lo stile, per rileggere i colori. */
  stile: string
}

export function Porta({ apertura, durata, alta = false, nascosta = false, stile }: Props) {
  const scena = useRef<HTMLDivElement>(null)
  const tela = useRef<HTMLCanvasElement>(null)
  const vetro = useRef<Vetro | null>(null)
  const [conGL, setConGL] = useState(true)
  const ferma = useReducedMotion() ?? false
  const o = useMotionValue(apertura)
  const sinistra = useTransform(o, (v) => `${-94 * v}%`)
  const destra = useTransform(o, (v) => `${94 * v}%`)

  // La porta segue l'apertura richiesta: risposte del check-in o respiro.
  useEffect(() => {
    if (ferma) {
      o.set(apertura)
      return
    }
    const a = animate(o, apertura, { duration: durata, ease: respiro })
    return () => a.stop()
  }, [apertura, durata, ferma, o])

  // WebGL: si crea una volta. Se manca o si perde, resta la porta in CSS.
  useEffect(() => {
    const c = tela.current
    if (!c) return
    vetro.current = creaVetro(c)
    if (!vetro.current) {
      setConGL(false)
      return
    }
    const perso = (e: Event) => {
      e.preventDefault()
      vetro.current = null
      setConGL(false)
    }
    c.addEventListener('webglcontextlost', perso)
    return () => c.removeEventListener('webglcontextlost', perso)
  }, [])

  // Colori dello stile attivo.
  useEffect(() => {
    if (vetro.current) impostaColori(vetro.current, getComputedStyle(document.body))
    dipingi(performance.now())
  }, [stile, conGL])

  const dipingi = (ora: number) => {
    const v = vetro.current
    const c = tela.current
    if (v && c) disegna(v, c, o.get(), ferma ? 1 : (ora / 1000) % 600)
  }

  // Ridisegno: in movimento ~30 fotogrammi al secondo solo se visibile; da fermo solo ai cambi.
  useEffect(() => {
    if (!conGL || nascosta) return
    const el = scena.current!
    const ro = new ResizeObserver(() => dipingi(performance.now()))
    ro.observe(el)
    if (ferma) {
      const via = o.on('change', () => dipingi(performance.now()))
      dipingi(performance.now())
      return () => {
        via()
        ro.disconnect()
      }
    }
    let visibile = true
    const io = new IntersectionObserver(([x]) => (visibile = x.isIntersecting))
    io.observe(el)
    let ultimo = 0
    let id = requestAnimationFrame(function giro(ora) {
      if (visibile && ora - ultimo > 30) {
        ultimo = ora
        dipingi(ora)
      }
      id = requestAnimationFrame(giro)
    })
    return () => {
      cancelAnimationFrame(id)
      io.disconnect()
      ro.disconnect()
    }
  }, [conGL, nascosta, ferma])

  return (
    <div
      ref={scena}
      className={`scena${alta ? ' alta' : ''}${conGL ? ' gl' : ''}`}
      hidden={nascosta}
      aria-hidden="true"
      data-testid="porta"
    >
      <svg viewBox="0 0 440 270" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--sky1)" />
            <stop offset="1" stopColor="var(--sky2)" />
          </linearGradient>
        </defs>
        <path fill="url(#cielo)" d="M0 0h440v190H0z" />
        <circle cx="220" cy="150" r="62" fill="var(--sun)" />
        <path fill="var(--sea)" d="M0 180h440v90H0z" />
        <path d="M168 190h104M184 202h72M176 216h88M200 232h40" stroke="var(--sun)" strokeWidth="2" opacity=".75" />
      </svg>
      <motion.div className="anta sx" style={{ x: sinistra }}>
        <i />
        <b />
      </motion.div>
      <motion.div className="anta dx" style={{ x: destra }}>
        <i />
        <b />
      </motion.div>
      {conGL && <canvas ref={tela} />}
    </div>
  )
}
