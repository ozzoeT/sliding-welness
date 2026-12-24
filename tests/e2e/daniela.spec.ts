import { expect, test, type Page } from '@playwright/test'
import { come, studio, telefono } from './viste'


const tab = (p: Page, nome: string) =>
  p.getByRole('navigation', { name: 'Sezioni di Daniela' }).getByRole('button', { name: nome }).click()

const apriGiulia = async (p: Page) => {
  await tab(p, 'Clienti')
  await studio(p).getByRole('button', { name: /^Giulia/ }).click()
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 1000 })
  await page.goto('./')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
})

test('scenario della demo: Giulia condivide, Daniela vede, risponde e la scheda arriva', async ({ page }) => {
  const t = telefono(page)
  const d = studio(page)
  for (const r of ['In tensione', 'Rallentare', '2 minuti']) await t.getByRole('button', { name: r }).click()
  await t.getByRole('button', { name: 'L’ho fatto' }).click()
  await t.getByRole('button', { name: 'Condividi con Daniela' }).click()
  await expect(d).toContainText('Oggi si sente in tensione e ha bisogno di rallentare. Ha fatto «Quattro respiri».')

  await come(page, 'Daniela')
  await apriGiulia(page)
  await d.getByLabel('Scrivi a Giulia').fill('Brava. Giovedì partiamo dal respiro.')
  await d.getByRole('button', { name: 'Invia messaggio' }).click()
  await expect(d.getByText('Inviato. Giulia lo vede nella sua Home.')).toBeVisible()
  await come(page, 'trainee')
  await t.getByRole('button', { name: 'Rifai il check-in' }).click()
  await expect(t.getByText('Brava. Giovedì partiamo dal respiro.')).toBeVisible()

  await come(page, 'Daniela')
  await d.getByRole('button', { name: 'Togli «Ponte» dalla scheda' }).click()
  await expect(d.getByRole('button', { name: 'Ponte', pressed: false })).toBeVisible()
  await d.getByRole('button', { name: 'Invia la scheda a Giulia' }).click()
  await expect(d.getByText('Inviata. Giulia la vede in Movimento.')).toBeVisible()
  await come(page, 'trainee')
  await t.getByRole('button', { name: 'Movimento' }).click()
  await expect(t.getByText('Nuova scheda da Daniela')).toBeVisible()
  await expect(t.locator('.esercizi li')).toHaveCount(3)
  await expect(t.locator('.esercizi')).not.toContainText('Ponte')
})

test('grafico: ogni sessione si legge e si sceglie da tastiera', async ({ page }) => {
  const d = studio(page)
  await come(page, 'Daniela')
  await apriGiulia(page)
  await expect(d.getByRole('heading', { name: '4 sessioni complete su 6, fastidio in 2' })).toBeVisible()
  const barre = d.locator('.grafico button')
  await barre.nth(2).focus()
  await page.keyboard.press('Enter')
  await expect(barre.nth(2)).toHaveAttribute('aria-pressed', 'true')
  await expect(d.locator('.grafico + p')).toContainText('3 esercizi su 4, versione essenziale, fastidio in «Ponte»')
})

test('posti liberi: proposta in ordine, passaggio, sì', async ({ page }) => {
  const d = studio(page)
  await come(page, 'Daniela')
  await tab(page, 'Posti')
  await expect(d.locator('.candidate li').first()).toHaveText('Carla: 1 lezione, scade tra 6 giorni')
  await expect(d.getByText('Proposto a Carla. Senza risposta entro 2 ore, passa a Marta.')).toBeVisible()
  await d.getByRole('button', { name: 'Passa a Marta' }).click()
  await d.getByRole('button', { name: 'Simula il sì di Marta' }).click()
  await expect(d.getByText('Posto riempito')).toBeVisible()
  await expect(d).toContainText('Marta, oggi alle 16:00')
})

test('una lezione confermata e poi annullata diventa un posto libero', async ({ page }) => {
  const t = telefono(page)
  const d = studio(page)
  await t.getByRole('button', { name: 'Movimento' }).click()
  const riga = t.locator('.orari li').first()
  const quando = (await riga.locator('span').first().innerText()).split('\n')[0]
  await riga.getByRole('button', { name: 'Prenota' }).click()
  await come(page, 'Daniela')
  await expect(d.getByRole('heading', { name: 'Da confermare' })).toBeVisible()
  await d.getByRole('button', { name: 'Conferma' }).click()
  await come(page, 'trainee')
  await riga.getByRole('button', { name: 'Annulla' }).click()
  await come(page, 'Daniela')
  await tab(page, 'Posti')
  await expect(d.getByText(`Posto libero ${quando}`)).toBeVisible()
})

test('si vede una vista alla volta, su telefono e computer', async ({ page }) => {
  for (const width of [390, 1200]) {
    await page.setViewportSize({ width, height: 844 })
    await come(page, 'trainee')
    await expect(telefono(page)).toBeVisible()
    await expect(studio(page)).toBeHidden()
    await come(page, 'Daniela')
    await expect(studio(page)).toBeVisible()
    await expect(telefono(page)).toBeHidden()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  }
})

test('percorso guidato: sei passi sulle schermate vere, poi si chiude e si riapre', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await come(page, 'Daniela')
  const g = page.getByRole('region', { name: 'Percorso guidato' })
  for (const [titolo, zona] of [
    ['Arrivi già preparata', '#z-riepilogo'],
    ['Le richieste in un posto solo', '#z-conferme'],
    ['Le tue persone', '#z-clienti'],
    ['La scheda la decidi tu', '#z-scheda'],
    ['Due righe, al momento giusto', '#z-messaggio'],
    ['I posti liberi si propongono da soli', '#z-posti'],
  ]) {
    await expect(g.getByRole('heading', { name: titolo })).toBeVisible()
    await expect(page.locator(zona)).toBeInViewport()
    await g.getByRole('button', { name: /Avanti|Ho capito/ }).click()
  }
  await expect(g).toHaveCount(0)
  await tab(page, 'Come funziona')
  await page.getByRole('button', { name: 'Mostrami: La scheda la decidi tu' }).click()
  await expect(g.getByRole('heading', { name: 'La scheda la decidi tu' })).toBeFocused()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter') // Chiudi la guida
  await expect(g).toHaveCount(0)
  await page.reload()
  await expect(g).toHaveCount(0)
})

test('una bozza di messaggio non si perde cambiando tab', async ({ page }) => {
  await come(page, 'Daniela')
  await apriGiulia(page)
  await studio(page).getByLabel('Scrivi a Giulia').fill('A metà')
  await tab(page, 'Posti')
  await apriGiulia(page)
  await expect(studio(page).getByLabel('Scrivi a Giulia')).toHaveValue('A metà')
})

test('i tab di Daniela non scorrono in orizzontale a 360 px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await come(page, 'Daniela')
  for (const t of ['Oggi', 'Clienti', 'Posti', 'Come funziona']) {
    await tab(page, t)
    expect(await page.evaluate(() => Math.max(document.documentElement.scrollWidth, ...[...document.querySelectorAll('.schermo')].map((e) => (e.scrollWidth > e.clientWidth ? 9999 : 0))))).toBeLessThanOrEqual(360)
  }
})

test('Clienti: chi guardare per primo, pagina di ognuno, ritorno alla riga', async ({ page }) => {
  await telefono(page).getByRole('button', { name: 'Movimento' }).click()
  await telefono(page).locator('.orari li').first().getByRole('button', { name: 'Prenota' }).click()
  await expect(page.getByRole('button', { name: /Vedi come Daniela.*1 in attesa/ })).toBeVisible()
  await come(page, 'Daniela')
  const d = studio(page)
  await expect(telefono(page)).toBeHidden()
  await tab(page, 'Clienti')
  const primi = d.getByRole('list', { name: 'Da guardare per primi' })
  await expect(primi.getByRole('listitem')).toHaveCount(4)
  await expect(primi).toContainText('1 richiesta da confermare')
  await expect(d.getByRole('list', { name: 'Tutto in ordine' }).getByRole('listitem')).toHaveCount(5)
  await primi.getByRole('button', { name: /^Marta/ }).click()
  await expect(d.getByRole('heading', { name: 'Marta' })).toBeFocused()
  await expect(d.getByText('Profilo di esempio.')).toBeVisible()
  await expect(d.getByLabel('Scrivi a Giulia')).toBeHidden()
  await d.getByRole('button', { name: '← Clienti' }).click()
  await expect(primi.getByRole('button', { name: /^Marta/ })).toBeFocused()
  await tab(page, 'Oggi')
  await d.getByRole('button', { name: 'Apri Sara' }).click()
  await expect(d.getByText('Vi vedete oggi alle 11:00.')).toBeVisible()
})

test('su un telefono basso la guida non copre ciò che spiega', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 })
  await come(page, 'Daniela')
  const guida = page.getByRole('region', { name: 'Percorso guidato' })
  await expect(guida).toBeVisible()
  for (const zona of ['#z-riepilogo', '#z-conferme']) {
    const z = (await page.locator(zona).boundingBox())!
    expect(z.y).toBeGreaterThanOrEqual(64)
    expect(z.y + z.height).toBeLessThanOrEqual((await guida.boundingBox())!.y)
    await guida.getByRole('button', { name: 'Avanti' }).click()
  }
})
