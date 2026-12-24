import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('./')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
})

test('la settimana conta i ritorni e il check-in di oggi entra subito', async ({ page }) => {
  const t = page.getByRole('region', { name: 'App cliente' })
  await t.getByRole('button', { name: 'Diario' }).click()
  await expect(t.getByText('Sei tornata 5 volte in 7 giorni')).toBeVisible()
  await expect(t.getByText('I giorni vuoti non azzerano nulla.')).toBeVisible()
  const settimana = t.getByRole('list', { name: 'Ultimi sette giorni' })
  await expect(settimana.getByRole('listitem')).toHaveCount(7)
  await expect(settimana.getByRole('listitem').last()).toContainText('Oggi: nessun check-in')

  await t.getByRole('button', { name: 'Home' }).click()
  for (const r of ['Con slancio', 'Muovermi', '2 minuti']) await t.getByRole('button', { name: r }).click()
  await t.getByRole('button', { name: 'L’ho fatto' }).click()
  await t.getByRole('button', { name: 'Guarda la tua settimana' }).click()

  await expect(t.getByText('Sei tornata 6 volte in 7 giorni')).toBeVisible()
  await expect(settimana.getByRole('listitem').last()).toContainText('Oggi: con slancio')
  const prima = t.locator('.diario li').first()
  await expect(prima).toContainText('Oggi')
  await expect(prima).toContainText('Sciogli le spalle')
})

test('nessun punteggio, percentuale o serie nel diario', async ({ page }) => {
  const t = page.getByRole('region', { name: 'App cliente' })
  await t.getByRole('button', { name: 'Diario' }).click()
  const testo = await t.innerText()
  expect(testo).not.toMatch(/%|punti|punteggio|serie|streak|record/i)
})

test('a 360 px la settimana non scorre in orizzontale', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.getByRole('region', { name: 'App cliente' }).getByRole('button', { name: 'Diario' }).click()
  expect(await page.evaluate(() => Math.max(document.documentElement.scrollWidth, ...[...document.querySelectorAll('.schermo')].map((e) => (e.scrollWidth > e.clientWidth ? 9999 : 0))))).toBeLessThanOrEqual(360)
})
