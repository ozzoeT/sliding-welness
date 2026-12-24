import { expect, test, type Page } from '@playwright/test'

const telefono = (p: Page) => p.getByRole('region', { name: 'App cliente' })
const studio = (p: Page) => p.getByRole('region', { name: 'Vista di Daniela' })

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 1000 })
  await page.goto('./')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await page.getByRole('button', { name: 'Salta per ora' }).click()
})

test('scenario della demo: Giulia condivide, Daniela vede, risponde e la scheda arriva', async ({ page }) => {
  const t = telefono(page)
  const d = studio(page)
  for (const r of ['In tensione', 'Rallentare', '2 minuti']) await t.getByRole('button', { name: r }).click()
  await t.getByRole('button', { name: 'L’ho fatto' }).click()
  await t.getByRole('button', { name: 'Condividi con Daniela' }).click()
  await expect(d).toContainText('Oggi si sente in tensione e ha bisogno di rallentare. Ha fatto «Quattro respiri».')

  await d.getByLabel('Scrivi a Giulia').fill('Brava. Giovedì partiamo dal respiro.')
  await d.getByRole('button', { name: 'Invia messaggio' }).click()
  await expect(d.getByText('Inviato. Giulia lo vede nella schermata Oggi.')).toBeVisible()
  await t.getByRole('button', { name: 'Rifai il check-in' }).click()
  await expect(t.getByText('Brava. Giovedì partiamo dal respiro.')).toBeVisible()

  await d.getByRole('button', { name: 'Togli «Ponte» dalla scheda' }).click()
  await expect(d.getByRole('button', { name: 'Ponte', pressed: false })).toBeVisible()
  await d.getByRole('button', { name: 'Invia la scheda a Giulia' }).click()
  await expect(d.getByText('Inviata. Giulia la vede in Movimento.')).toBeVisible()
  await t.getByRole('button', { name: 'Movimento' }).click()
  await expect(t.getByText('Nuova scheda da Daniela')).toBeVisible()
  await expect(t.locator('.esercizi li')).toHaveCount(3)
  await expect(t.locator('.esercizi')).not.toContainText('Ponte')
})

test('grafico: ogni sessione si legge e si sceglie da tastiera', async ({ page }) => {
  const d = studio(page)
  await expect(d.getByRole('heading', { name: '4 sessioni complete su 6, fastidio in 2' })).toBeVisible()
  const barre = d.locator('.grafico button')
  await barre.nth(2).focus()
  await page.keyboard.press('Enter')
  await expect(barre.nth(2)).toHaveAttribute('aria-pressed', 'true')
  await expect(d.locator('.grafico + p')).toContainText('3 esercizi su 4, versione essenziale, fastidio in «Ponte»')
})

test('posti liberi: proposta in ordine, passaggio, sì', async ({ page }) => {
  const d = studio(page)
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
  await riga.getByRole('button', { name: 'Prenota' }).click()
  await expect(d.getByRole('heading', { name: 'Da confermare' })).toBeVisible()
  await d.getByRole('button', { name: 'Conferma' }).click()
  const quando = (await riga.locator('span').first().innerText()).split('\n')[0]
  await riga.getByRole('button', { name: 'Annulla' }).click()
  await expect(d.getByText(`Posto libero ${quando}`)).toBeVisible()
})

test('sotto i 1000 px si passa da cliente a Daniela', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(studio(page)).toBeHidden()
  await page.getByRole('button', { name: 'Daniela', exact: true }).click()
  await expect(studio(page)).toBeVisible()
  await expect(telefono(page)).toBeHidden()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
})
