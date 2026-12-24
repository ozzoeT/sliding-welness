import { expect, test, type Page } from '@playwright/test'

const telefono = (p: Page) => p.getByRole('region', { name: 'App cliente' })
const daniela = (p: Page) => p.getByRole('region', { name: 'Vista di Daniela' })

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 1000 })
  await page.goto('./')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await telefono(page).getByRole('button', { name: /La tua bussola/ }).click()
})

async function compila(page: Page, daIntro = true) {
  const t = telefono(page)
  if (daIntro) await t.getByRole('button', { name: 'Inizia' }).click()
  if (daIntro) await expect(t.getByRole('heading', { name: 'Da dove vuoi iniziare?' })).toBeFocused()
  await t.getByRole('button', { name: 'Posturale & movimento consapevole' }).click()
  await t.getByRole('button', { name: 'Continua' }).click()
  for (const e of ['passo molte ore nella stessa posizione', 'mi sento rigido/a nei movimenti', 'voglio integrare mobilità e respirazione'])
    await t.getByRole('button', { name: e }).click()
}

test('dalla Home: area, esattamente tre elementi, sintesi con i testi del sito', async ({ page }) => {
  const t = telefono(page)
  await expect(t.getByRole('heading', { name: 'Una bussola, non un test.' })).toBeVisible()
  await expect(t.getByRole('navigation', { name: 'Sezioni' })).toHaveCount(0)
  await t.getByRole('button', { name: 'Inizia' }).click()
  await expect(t.getByRole('button', { name: 'Continua' })).toBeDisabled()
  await compila(page, false)
  await expect(t.getByRole('status').first()).toHaveText('3 / 3')
  await expect(t.getByRole('button', { name: 'cerco un lavoro graduale e sostenibile' })).toBeDisabled()
  await t.getByRole('button', { name: 'Genera la tua bussola' }).click()
  await expect(t.getByRole('heading', { name: 'La tua prima bussola.' })).toBeFocused()
  await expect(t).toContainText('Movimento consapevole')
  await expect(t).toContainText('Un breve momento di osservazione del corpo + una routine di movimento sostenibile.')
  await expect(t).toContainText('Mobilità')
})

test('nessun invio senza richiesta esplicita; con la richiesta Daniela vede la sintesi', async ({ page }) => {
  const t = telefono(page)
  await compila(page)
  await t.getByRole('button', { name: 'Genera la tua bussola' }).click()
  await t.getByLabel(/qual è il tuo obiettivo/).fill('Muovermi senza rigidità dopo il lavoro')
  await expect(daniela(page)).not.toContainText('passo molte ore')
  await t.getByRole('button', { name: 'Richiedi la Sessione 0 gratuita' }).click()
  await expect(t.getByText('Daniela ha la tua bussola e ti risponde entro 24 ore.')).toBeVisible()
  const b = daniela(page).getByRole('definition').filter({ hasText: 'passo molte ore' })
  await expect(b).toBeVisible()
  await expect(daniela(page)).toContainText('«Muovermi senza rigidità dopo il lavoro»')
  await t.getByRole('button', { name: 'Richiesta inviata. Annulla' }).click()
  await expect(daniela(page)).not.toContainText('passo molte ore')
})

test('dopo la bussola: il micro-passo arriva in Home, la bussola si riapre dal Lab', async ({ page }) => {
  const t = telefono(page)
  await compila(page)
  await t.getByRole('button', { name: 'Genera la tua bussola' }).click()
  await t.getByRole('button', { name: 'Chiudi la bussola' }).click()
  for (const r of ['In tensione', 'Rallentare', '2 minuti']) await t.getByRole('button', { name: r, exact: true }).click()
  await expect(t).toContainText('Dalla tua bussola. Un breve momento di osservazione del corpo')
  await t.getByRole('button', { name: 'Il Lab' }).click()
  await t.getByRole('button', { name: 'Rivedi la bussola e chiedi la Sessione 0' }).click()
  await expect(t.getByRole('heading', { name: 'La tua prima bussola.' })).toBeVisible()
  await page.reload()
  await expect(t.getByRole('heading', { name: 'La tua prima bussola.' })).toBeVisible()
})

test('a 360 px la bussola non scorre in orizzontale', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await compila(page)
  await telefono(page).getByRole('button', { name: 'Genera la tua bussola' }).click()
  expect(await page.evaluate(() => Math.max(document.documentElement.scrollWidth, ...[...document.querySelectorAll('.schermo')].map((e) => (e.scrollWidth > e.clientWidth ? 9999 : 0))))).toBeLessThanOrEqual(360)
})
