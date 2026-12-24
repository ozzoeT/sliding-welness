import { useState } from 'react'
import { CLIENTE } from '../../data/persone'
import { useStore } from '../../state/store'

export function Messaggio() {
  const { fai } = useStore()
  const [testo, setTesto] = useState('')
  const [esito, setEsito] = useState('')

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (!testo.trim()) return setEsito('Scrivi prima una riga.')
        fai({ tipo: 'inviaMessaggio', testo })
        setTesto('')
        setEsito(`Inviato. ${CLIENTE.nome} lo vede nella schermata Oggi.`)
      }}
    >
      <label htmlFor="messaggio" style={{ display: 'block', margin: '0 0 6px', fontWeight: 600 }}>
        Scrivi a {CLIENTE.nome}
      </label>
      <textarea id="messaggio" placeholder="Una riga basta" value={testo} onChange={(e) => setTesto(e.target.value)} />
      <button className="go" type="submit" style={{ marginTop: 10 }}>
        Invia messaggio
      </button>
      <p className="sm" role="status" style={{ marginTop: 6 }}>
        {esito}
      </p>
    </form>
  )
}
