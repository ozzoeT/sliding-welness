import { useCallback, useEffect, useRef, useState } from 'react'
import { RESPIRO } from '../../data/checkin'

export type FaseRespiro = { fase: 'attesa' } | { fase: 'dentro' | 'fuori'; ciclo: number }

/** Respiro guidato: attesa, poi 4 cicli di 4 secondi dentro e 6 fuori. */
export function useRespiro(allaFine: () => void) {
  const [fase, setFase] = useState<FaseRespiro | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const fine = useRef(allaFine)
  fine.current = allaFine

  const ferma = useCallback(() => {
    clearTimeout(timer.current)
    setFase(null)
  }, [])

  const inizia = useCallback(() => {
    clearTimeout(timer.current)
    setFase({ fase: 'attesa' })
    let passo = 0
    const avanti = () => {
      if (passo === RESPIRO.cicli * 2) {
        setFase(null)
        fine.current()
        return
      }
      const dentro = passo % 2 === 0
      setFase({ fase: dentro ? 'dentro' : 'fuori', ciclo: (passo >> 1) + 1 })
      passo++
      timer.current = window.setTimeout(avanti, (dentro ? RESPIRO.dentro : RESPIRO.fuori) * 1000)
    }
    timer.current = window.setTimeout(avanti, RESPIRO.attesa * 1000)
  }, [])

  useEffect(() => () => clearTimeout(timer.current), [])

  return { fase, inizia, ferma }
}

/** Dove deve stare la porta durante il respiro, e in quanto tempo arrivarci. */
export function aperturaRespiro(f: FaseRespiro): { apertura: number; durata: number } {
  if (f.fase === 'dentro') return { apertura: 1, durata: RESPIRO.dentro }
  if (f.fase === 'fuori') return { apertura: RESPIRO.chiusa, durata: RESPIRO.fuori }
  return { apertura: RESPIRO.chiusa, durata: 0.9 }
}
