import { expect, test, type Page } from '@playwright/test'

const telefono = (p: Page) => p.getByRole('region', { name: 'App cliente' })
const daniela = (p: Page) => p.getByRole('region', { name: 'Vista di Daniela' })

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 1000 })
  await page.goto('./')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await telefono(page).getByRole('button', { name: 'Il Lab' }).click()
  await telefono(page).getByRole('button', { name: 'Componi la tua combo' }).click()
})

async function finoAlRiepilogo(page: Page) {
  const t = telefono(page)
  await t.getByRole('radio', { name: '4 ore', exact: true }).check()
  await t.getByRole('radio', { name: /Fiducia/ }).check()
  await t.getByRole('group', { name: /Giorno/ }).getByRole('radio').first().check()
  await t.getByRole('button', { name: 'Continua' }).click()
  await t.getByRole('checkbox', { name: /Pilates Matwork/ }).check()
  await t.getByRole('radio', { name: 'Dopo il lavoro' }).check()
  await t.getByRole('checkbox', { name: /Doccia privata/ }).check()
  await t.getByRole('button', { name: 'Vedi il riepilogo' }).click()
}

test('una sola richiesta con sala, attività e doccia: Daniela la vede e la conferma', async ({ page }) => {
  const t = telefono(page)
  await expect(t.getByRole('heading', { name: 'Dove lavori?' })).toBeFocused()
  await expect(t.getByRole('button', { name: 'Continua' })).toBeDisabled()
  await finoAlRiepilogo(page)
  await expect(t.getByRole('heading', { name: 'La tua combo.' })).toBeFocused()
  for (const x of ['Fiducia, Executive Room SP4', '220 € + IVA', 'Pilates Matwork', 'Dopo il lavoro', 'Sì, con asciugamano'])
    await expect(t).toContainText(x)
  // Le sole cifre in euro sono quelle della sala.
  expect((await t.innerText()).match(/\d+ €/g)).toEqual(['220 €'])

  await expect(daniela(page)).not.toContainText('Work & Wellness')
  await t.getByRole('button', { name: 'Invia la richiesta' }).click()
  await expect(t.getByRole('heading', { name: 'Richiesta inviata.' })).toBeFocused()
  await expect(daniela(page)).toContainText('Fiducia, Executive Room SP4')
  await daniela(page).getByRole('button', { name: 'Conferma la combo' }).click()
  await expect(t.getByRole('heading', { name: 'La tua combo è confermata.' })).toBeVisible()
  await expect(daniela(page)).toContainText('Work & Wellness confermato')
  await t.getByRole('button', { name: '← Il Lab' }).click()
  await expect(t.getByRole('button', { name: 'Vedi la tua combo' })).toBeFocused()
})

test('annullando sparisce da Daniela e le scelte restano, anche ricaricando', async ({ page }) => {
  const t = telefono(page)
  await finoAlRiepilogo(page)
  await t.getByRole('button', { name: 'Invia la richiesta' }).click()
  await t.getByRole('button', { name: 'Annulla la richiesta' }).click()
  await expect(daniela(page)).not.toContainText('Work & Wellness')
  await page.reload()
  await t.getByRole('button', { name: 'Il Lab' }).click()
  await t.getByRole('button', { name: 'Componi la tua combo' }).click()
  await expect(t.getByRole('radio', { name: /Fiducia/ })).toBeChecked()
})

test('Sliding Experience è su preventivo', async ({ page }) => {
  const t = telefono(page)
  await t.getByRole('radio', { name: /Sliding Experience/ }).check()
  await expect(t.getByRole('radio', { name: /Coraggio.*su preventivo/ })).toBeVisible()
  expect(await t.innerText()).not.toMatch(/\d+ €/)
})

test('«Ricomincia la demo» a metà riporta alla Home', async ({ page }) => {
  await finoAlRiepilogo(page)
  await page.getByRole('button', { name: 'Demo', exact: true }).click()
  await page.getByRole('button', { name: 'Ricomincia la demo' }).click()
  await expect(telefono(page).getByRole('heading', { name: 'Come arrivi, adesso?' })).toBeVisible()
})

test('a 360 px i tre passaggi non scorrono in orizzontale e i pulsanti sono almeno 44 px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  const largo = () => page.evaluate(() => Math.max(document.documentElement.scrollWidth, ...[...document.querySelectorAll('.schermo')].map((e) => (e.scrollWidth > e.clientWidth ? 9999 : 0))))
  expect(await largo()).toBeLessThanOrEqual(360)
  for (const x of await telefono(page).locator('.scelta label').all()) expect((await x.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  await finoAlRiepilogo(page)
  expect(await largo()).toBeLessThanOrEqual(360)
})
