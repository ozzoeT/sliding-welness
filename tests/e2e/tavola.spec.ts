import { expect, test, type Page } from '@playwright/test'

const telefono = (p: Page) => p.getByRole('region', { name: 'App cliente' })

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await telefono(page).getByRole('button', { name: 'Tavola' }).click()
})

test('ricetta viva: dosi, spesa per reparti, spunte e ritorno all’elenco', async ({ page }) => {
  const t = telefono(page)
  const zuppa = t.locator('.ricette li').filter({ hasText: 'zuppa veloce' })
  await zuppa.getByRole('button', { name: 'Apri la ricetta' }).click()
  await expect(t.getByRole('heading', { level: 2 })).toBeFocused()
  await expect(t.getByRole('group', { name: 'Dosi' })).toContainText('2 porzioni')
  await t.getByRole('button', { name: 'Aggiungi una porzione' }).click()
  await expect(t.getByRole('group', { name: 'Dosi' })).toContainText('3 porzioni')
  await expect(t.locator('.ingredienti li').filter({ hasText: 'Carota' })).toContainText('1½ carote')
  await t.getByRole('button', { name: 'Aggiungi alla spesa per 3 porzioni' }).click()
  await t.getByRole('button', { name: '← Tutte le ricette' }).click()
  await expect(zuppa.getByRole('button', { name: 'Apri la ricetta' })).toBeFocused()
  await expect(zuppa.getByText('Nella spesa')).toBeVisible()

  const spesa = t.getByRole('region', { name: 'Lista della spesa' })
  await expect(spesa.getByRole('group', { name: 'Ortofrutta' })).toBeVisible()
  const lenticchie = spesa.getByRole('checkbox', { name: /Lenticchie cotte 240 g/ })
  await lenticchie.check()
  await expect(lenticchie).toBeChecked()
})

test('passo per passo: avanti, indietro, ricomincia', async ({ page }) => {
  const t = telefono(page)
  await t.locator('.ricette li').filter({ hasText: 'Burger' }).getByRole('button', { name: 'Apri la ricetta' }).click()
  const passi = t.getByRole('region', { name: 'Passo per passo' })
  await expect(passi).toContainText('Passaggio 1 di 4')
  await expect(passi.getByRole('button', { name: 'Indietro' })).toBeDisabled()
  for (let i = 0; i < 3; i++) await passi.getByRole('button', { name: 'Passaggio successivo' }).click()
  await expect(passi).toContainText('Passaggio 4 di 4')
  await passi.getByRole('button', { name: 'Ricomincia' }).click()
  await expect(passi).toContainText('Passaggio 1 di 4')
})

test('lo Sliding Journal resta sul telefono e Daniela non lo vede', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 900 })
  const t = telefono(page)
  await t.locator('.ricette li').filter({ hasText: 'Cremoso' }).getByRole('button', { name: 'Apri la ricetta' }).click()
  await t.getByLabel('Il tuo Sliding Journal').fill('Una colazione seduta, il sabato.')
  await expect(t.getByText('Resta su questo telefono. Daniela non lo vede.')).toBeVisible()
  await expect(page.getByRole('region', { name: 'Vista di Daniela' })).not.toContainText('Una colazione seduta')
  await page.reload()
  await t.getByRole('button', { name: 'Tavola' }).click()
  await t.locator('.ricette li').filter({ hasText: 'Cremoso' }).getByRole('button', { name: 'Apri la ricetta' }).click()
  await expect(t.getByLabel('Il tuo Sliding Journal')).toHaveValue('Una colazione seduta, il sabato.')
})

test('avvertenza, nessun numero nutrizionale, link all’articolo originale', async ({ page }) => {
  const t = telefono(page)
  await expect(t.getByText(/Educazione alimentare, non attività sanitaria/)).toBeVisible()
  await t.locator('.ricette li').filter({ hasText: 'Spaghetti' }).getByRole('button', { name: 'Apri la ricetta' }).click()
  expect(await t.innerText()).not.toMatch(/kcal|calorie|\d+\s?g di (proteine|carboidrati|grassi)/i)
  await expect(t.getByRole('link', { name: 'Ricetta completa su The Wellness Table' })).toHaveAttribute(
    'href',
    'https://sliding-doors.blog/spaghetti-grano-saraceno-zucchine/',
  )
})

test('a 360 px la ricetta e la spesa non scorrono in orizzontale', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  const t = telefono(page)
  await t.locator('.ricette li').first().getByRole('button', { name: 'Apri la ricetta' }).click()
  await t.getByRole('button', { name: /Aggiungi alla spesa/ }).click()
  expect(await page.evaluate(() => Math.max(document.documentElement.scrollWidth, ...[...document.querySelectorAll('.schermo')].map((e) => (e.scrollWidth > e.clientWidth ? 9999 : 0))))).toBeLessThanOrEqual(360)
  await t.getByRole('button', { name: '← Tutte le ricette' }).click()
  expect(await page.evaluate(() => Math.max(document.documentElement.scrollWidth, ...[...document.querySelectorAll('.schermo')].map((e) => (e.scrollWidth > e.clientWidth ? 9999 : 0))))).toBeLessThanOrEqual(360)
})
