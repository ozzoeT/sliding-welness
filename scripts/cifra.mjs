// Cifratura condivisa dallo script di build e dai test.
// AES-GCM 256 con chiave derivata dalla password (PBKDF2, SHA-256). Stessi parametri della pagina d'ingresso.
import { webcrypto as crypto } from 'node:crypto'

export const ITERAZIONI = 600_000

const b64 = (u8) => Buffer.from(u8).toString('base64')
const daB64 = (s) => new Uint8Array(Buffer.from(s, 'base64'))

async function chiave(password, sale, iterazioni) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: sale, iterations: iterazioni, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

/** Cifra più testi con la stessa password: ognuno ha il suo vettore iniziale. */
export async function cifra(password, testi, iterazioni = ITERAZIONI) {
  const sale = crypto.getRandomValues(new Uint8Array(16))
  const k = await chiave(password, sale, iterazioni)
  const parti = {}
  for (const [nome, testo] of Object.entries(testi)) {
    const iv = crypto.getRandomValues(new Uint8Array(12))
    const dati = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(testo)))
    parti[nome] = { iv: b64(iv), dati: b64(dati) }
  }
  return { v: 1, sale: b64(sale), iterazioni, parti }
}

/** Inverso di cifra: serve ai test. La pagina d'ingresso fa lo stesso nel browser. */
export async function decifra(password, pacchetto) {
  const k = await chiave(password, daB64(pacchetto.sale), pacchetto.iterazioni)
  const out = {}
  for (const [nome, p] of Object.entries(pacchetto.parti)) {
    const chiaro = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: daB64(p.iv) }, k, daB64(p.dati))
    out[nome] = new TextDecoder().decode(chiaro)
  }
  return out
}
