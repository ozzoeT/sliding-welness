import { describe, expect, it } from 'vitest'
import { cifra, decifra } from './cifra.mjs'

describe('cifratura della build', () => {
  it('con la password giusta torna il testo originale', async () => {
    const p = await cifra('una-password-lunga', { js: 'console.log(1)', css: 'body{}' }, 1000)
    expect(await decifra('una-password-lunga', p)).toEqual({ js: 'console.log(1)', css: 'body{}' })
  })

  it('con la password sbagliata non si legge nulla', async () => {
    const p = await cifra('una-password-lunga', { js: 'segreto' }, 1000)
    await expect(decifra('un-altra-password', p)).rejects.toThrow()
  })

  it('il pacchetto non contiene il testo in chiaro', async () => {
    const p = await cifra('una-password-lunga', { js: 'Burger di ceci al rosmarino' }, 1000)
    expect(JSON.stringify(p)).not.toContain('Burger')
  })
})
