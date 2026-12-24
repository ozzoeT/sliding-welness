import { expect, test } from '@playwright/test'

// Stessa password di scripts/serve-e2e.mjs: vale solo per i test.
const PASSWORD_TEST = 'solo-per-i-test-e2e'
const PROTETTO = 'http://localhost:4175/sliding-welness/'

// La chiave si ricava con 600.000 passaggi apposta: con molti test in parallelo serve tempo.
test.describe.configure({ timeout: 90_000 })

test('senza password si vede solo l’ingresso, e i file dell’app non sono leggibili', async ({ page, request }) => {
  await page.goto(PROTETTO)
  await expect(page.getByRole('heading', { name: 'Sliding Wellness' })).toBeVisible()
  await expect(page.getByLabel('Password')).toBeFocused()
  await expect(page.getByRole('region', { name: 'App cliente' })).toHaveCount(0)
  const pacchetto = await (await request.get(PROTETTO + 'app.cifrata.json')).text()
  expect(pacchetto).not.toMatch(/Giulia|Burger|Daniela/)
})

test('password sbagliata: messaggio chiaro, si può riprovare', async ({ page }) => {
  await page.goto(PROTETTO)
  await page.getByLabel('Password').fill('non-è-questa')
  await page.getByRole('button', { name: 'Entra' }).click()
  await expect(page.getByRole('alert')).toHaveText('Password non corretta.', { timeout: 45_000 })
  await expect(page.getByLabel('Password')).toBeFocused()
})

test('password giusta: si apre la demo e resta aperta ricaricando la scheda', async ({ page }) => {
  await page.goto(PROTETTO)
  await page.getByLabel('Password').fill(PASSWORD_TEST)
  await page.keyboard.press('Enter')
  const t = page.getByRole('region', { name: 'App cliente' })
  await expect(t.getByRole('heading', { name: 'Una bussola, non un test.' })).toBeVisible({ timeout: 45_000 })
  await t.getByRole('button', { name: 'Salta per ora' }).click()
  await t.getByRole('button', { name: 'Tavola' }).click()
  await expect(t.getByText('Burger di ceci al rosmarino')).toBeVisible()
  await page.reload()
  await expect(page.getByRole('region', { name: 'App cliente' })).toBeVisible({ timeout: 45_000 })
})

test('senza «Ricordami» una nuova sessione chiede di nuovo la password', async ({ browser }) => {
  const a = await browser.newContext()
  const p = await a.newPage()
  await p.goto(PROTETTO)
  await p.getByLabel('Password').fill(PASSWORD_TEST)
  await p.keyboard.press('Enter')
  await expect(p.getByRole('region', { name: 'App cliente' })).toBeVisible({ timeout: 45_000 })
  const stato = await a.storageState()
  await a.close()
  const b = await browser.newContext({ storageState: stato })
  const q = await b.newPage()
  await q.goto(PROTETTO)
  await expect(q.getByLabel('Password')).toBeVisible()
  await b.close()
})
