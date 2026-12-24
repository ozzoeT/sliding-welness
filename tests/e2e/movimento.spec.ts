import { expect, test, type Page } from '@playwright/test'
import { come, studio, telefono } from './viste'


test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 1000 })
  await page.goto('./')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await telefono(page).getByRole('button', { name: 'Movimento' }).click()
})

test('l’interfaccia dice prima che il riscontro arriva a Daniela', async ({ page }) => {
  await expect(telefono(page).getByText('Alla fine ti chiedo com’è andata. La risposta arriva a Daniela.')).toBeVisible()
})

test('sessione essenziale completa, da tastiera, con riscontro a Daniela', async ({ page }) => {
  const t = telefono(page)
  await t.getByRole('radio', { name: /Essenziale/ }).check()
  await t.getByRole('button', { name: 'Inizia la versione essenziale' }).click()
  const d = page.getByRole('dialog', { name: 'Sessione a casa' })
  await expect(d).toBeVisible()
  await expect(d.getByRole('heading', { name: 'Respiro laterale' })).toBeFocused()
  await expect(d.getByText('Esercizio 1 di 4')).toBeVisible()
  for (let i = 0; i < 4; i++) await d.getByRole('button', { name: /^(Prossimo|Termina)$/ }).click()
  await expect(d.getByRole('heading', { name: 'Com’è andata?' })).toBeFocused()
  await d.getByRole('button', { name: 'Faticosa' }).click()
  await expect(d).toBeHidden()
  await expect(t.getByRole('button', { name: 'Rifai la sessione' })).toBeFocused()
  await expect(studio(page)).toContainText('A casa: versione essenziale, 4 esercizi su 4, sessione faticosa.')
  await expect(studio(page)).toContainText('Valuta una scheda più corta.')
})

test('la versione media ripete la scheda in due giri', async ({ page }) => {
  const t = telefono(page)
  await t.getByRole('button', { name: 'Inizia la versione media' }).click()
  const d = page.getByRole('dialog')
  for (let i = 0; i < 4; i++) await d.getByRole('button', { name: 'Prossimo' }).click()
  await expect(d.getByText('Esercizio 1 di 4 · giro 2 di 2')).toBeVisible()
})

test('il timer passa da solo all’esercizio successivo', async ({ page }) => {
  await page.clock.install()
  await page.reload()
  await telefono(page).getByRole('button', { name: /^Inizia la versione/ }).click()
  const d = page.getByRole('dialog')
  await expect(d.getByRole('timer')).toHaveText('40')
  await page.clock.runFor(41_000)
  await expect(d.getByRole('heading', { name: 'Ponte' })).toBeVisible()
  await d.getByRole('button', { name: 'Pausa' }).click()
  const fermo = await d.getByRole('timer').innerText()
  await page.clock.runFor(5_000)
  await expect(d.getByRole('timer')).toHaveText(fermo)
})

test('un fastidio mette in pausa la scheda finché Daniela non la riattiva', async ({ page }) => {
  const t = telefono(page)
  await t.getByRole('button', { name: /^Inizia la versione/ }).click()
  const d = page.getByRole('dialog')
  await d.getByRole('button', { name: 'Prossimo' }).click()
  await d.getByRole('button', { name: 'Sento un fastidio' }).click()
  await expect(t.getByText('Scheda in pausa')).toBeVisible()
  await expect(t.getByRole('button', { name: /^Inizia|^Rifai la sessione/ })).toHaveCount(0)
  await expect(studio(page)).toContainText('Ha segnalato un fastidio in «Ponte»: parti da lì. La scheda è in pausa.')
  await come(page, 'Daniela')
  await studio(page).getByRole('button', { name: 'Riattiva la scheda', exact: true }).click()
  await come(page, 'trainee')
  await expect(t.getByRole('button', { name: 'Rifai la sessione' })).toBeVisible()
})

test('Esc chiude la sessione senza registrarla', async ({ page }) => {
  await telefono(page).getByRole('button', { name: /^Inizia la versione/ }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(studio(page)).toContainText('Non ha ancora fatto la scheda a casa.')
})

test('videochiamata simulata con microfono e video', async ({ page }) => {
  await telefono(page).getByRole('button', { name: 'Entra in videochiamata' }).click()
  const d = page.getByRole('dialog', { name: 'Videochiamata con Daniela' })
  await expect(d.getByText('Videochiamata simulata')).toBeVisible()
  await d.getByRole('button', { name: 'Spegni video' }).click()
  await expect(d.getByRole('button', { name: 'Accendi video' })).toBeVisible()
  await d.getByRole('button', { name: 'Esci' }).click()
  await expect(d).toBeHidden()
})

test('prenotazione: richiesta, conferma di Daniela, limite del percorso', async ({ page }) => {
  const t = telefono(page)
  const righe = t.locator('.orari li')
  await righe.nth(0).getByRole('button', { name: 'Prenota' }).click()
  await expect(righe.nth(0)).toContainText('Richiesta inviata')
  await expect(t.getByText('5 fatte, 0 confermate, 1 in attesa di conferma, 2 da prenotare')).toBeVisible()

  await come(page, 'Daniela')
  await studio(page).getByRole('button', { name: 'Conferma' }).click()
  await come(page, 'trainee')
  await expect(righe.nth(0)).toContainText('Confermata da Daniela')

  await righe.nth(1).getByRole('button', { name: 'Prenota' }).click()
  await righe.nth(2).getByRole('button', { name: 'Prenota' }).click()
  await expect(righe.nth(3).getByRole('button', { name: 'Prenota' })).toBeDisabled()
})

test('a 360 px il lettore e le versioni restano nel telefono', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await expect(telefono(page).getByRole('radio')).toHaveCount(3)
  expect(await page.evaluate(() => Math.max(document.documentElement.scrollWidth, ...[...document.querySelectorAll('.schermo')].map((e) => (e.scrollWidth > e.clientWidth ? 9999 : 0))))).toBeLessThanOrEqual(360)
  await telefono(page).getByRole('button', { name: /^Inizia la versione/ }).click()
  expect(await page.evaluate(() => Math.max(document.documentElement.scrollWidth, ...[...document.querySelectorAll('.schermo')].map((e) => (e.scrollWidth > e.clientWidth ? 9999 : 0))))).toBeLessThanOrEqual(360)
})
