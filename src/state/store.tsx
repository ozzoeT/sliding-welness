import { createContext, useContext, useEffect, useReducer, type Dispatch, type ReactNode } from 'react'
import { riduci, statoIniziale, type Azione, type Stato } from './stato'

const CHIAVE = 'sliding-wellness-demo-v2'

function carica(): Stato {
  try {
    const raw = localStorage.getItem(CHIAVE)
    if (raw) {
      const s = JSON.parse(raw) as Stato
      if (s.versione === 2) return { ...statoIniziale(), ...s }
    }
  } catch {
    // Stato salvato illeggibile: si riparte dai dati di esempio.
  }
  return statoIniziale()
}

const Ctx = createContext<{ s: Stato; fai: Dispatch<Azione> } | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, fai] = useReducer(riduci, undefined, carica)
  useEffect(() => {
    try {
      localStorage.setItem(CHIAVE, JSON.stringify(s))
    } catch {
      // Navigazione privata o spazio pieno: la demo funziona lo stesso.
    }
  }, [s])
  return <Ctx.Provider value={{ s, fai }}>{children}</Ctx.Provider>
}

export function useStore() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useStore fuori da StoreProvider')
  return v
}
