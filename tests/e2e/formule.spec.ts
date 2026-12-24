import { expect, test, type Page } from '@playwright/test'

const telefono = (p: Page) => p.getByRole('region', { name: 'App cliente' })
const daniela = (p: Page) => p.getByRole('region', { name: 'Vista di Daniela' })

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 1000 })
  await page.goto('./')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await telefono(page).getByRole('button', { name: 'Il Lab' }).click()
})

test('cinque formule con i testi del sito e nessuna cifra', async ({ page }) => {
  const f = telefono(page).getByRole('region', { name: 'Il tuo Pilates' })
  for (const t of ['Matwork', 'A corpo libero, sul tappetino.', 'Reformer 1:1', 'Massimo tre persone, una per Reformer.', 'Posturale', 'Barrel e Chair'])
    await expect(f).toContainText(t)
  await expect(f.locator('.lista-formule > li').filter({ hasText: 'Reformer 1:1' })).toContainText('Il tuo percorso')
  expect(await f.innerText()).not.toMatch(/€|\d+\s?min/)
})

test('piccolo gruppo: la lezione piena è bloccata, nell’altra si prende il terzo posto', async ({ page }) => {
  const g = telefono(page).getByRole('list', { name: /piccolo gruppo/ })
  const [piena, libera] = [g.getByRole('listitem').nth(0), g.getByRole('listitem').nth(1)]
  await expect(piena.getByRole('button', { name: 'Completo' })).toBeDisabled()
  await expect(piena.getByRole('img', { name: '3 posti occupati su 3' })).toBeVisible()
  await expect(libera.getByRole('img', { name: '2 posti occupati su 3' })).toBeVisible()
  await libera.getByRole('button', { name: /Chiedi un posto/ }).click()
  await expect(libera.getByRole('img', { name: '3 posti occupati su 3' })).toBeVisible()
  await expect(libera.getByText('Posto richiesto')).toBeVisible()
  await expect(daniela(page)).toContainText('Con Marta, Paolo: 3 posti su 3')
  await libera.getByRole('button', { name: /Lascia il posto/ }).click()
  await expect(daniela(page)).not.toContainText('Con Marta, Paolo')
})

test('chiedere informazioni su una formula e su AKUIS arriva a Daniela', async ({ page }) => {
  const t = telefono(page)
  await t.getByRole('button', { name: 'Chiedi a Daniela di Posturale' }).click()
  await t.getByText('Performance training con AKUIS').click()
  await expect(t).toContainText('Forza, velocità e postura: i numeri li vedi.')
  await t.getByRole('button', { name: 'Chiedi a Daniela di Performance training con AKUIS' }).click()
  await expect(t.getByText('Daniela ha le tue richieste: prezzi, durate e giorni te li dice lei.')).toBeVisible()
  const coda = daniela(page).locator('.lista-righe').first()
  await expect(coda).toContainText('Posturale')
  await expect(coda).toContainText('Performance training con AKUIS')
  await t.getByRole('button', { name: 'Annulla la richiesta su Posturale' }).click()
  await expect(coda).not.toContainText('Posturale')
})

test('a 360 px le formule non scorrono in orizzontale', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await telefono(page).getByText('Performance training con AKUIS').click()
  expect(await page.evaluate(() => Math.max(document.documentElement.scrollWidth, ...[...document.querySelectorAll('.schermo')].map((e) => (e.scrollWidth > e.clientWidth ? 9999 : 0))))).toBeLessThanOrEqual(360)
})
