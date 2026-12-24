import { expect, test, type Page } from '@playwright/test'
import { come, studio, telefono } from './viste'


test.beforeEach(async ({ page }) => {
  await page.goto('./')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
})

test('check-in da tastiera: il focus segue le domande fino al gesto', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const t = telefono(page)
  await t.getByRole('button', { name: 'In tensione' }).focus()
  await page.keyboard.press('Enter')
  await expect(t.getByRole('heading', { name: 'Di cosa hai bisogno davvero?' })).toBeFocused()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter') // Rallentare
  await expect(t.getByRole('heading', { name: 'Quanto spazio puoi darti?' })).toBeFocused()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter') // 2 minuti
  await expect(t.getByRole('heading', { name: 'Quattro respiri' })).toBeFocused()
  await expect(t.getByRole('button', { name: 'Inizia il respiro' })).toBeVisible()
})

test('Daniela vede il check-in solo dopo la condivisione', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 900 })
  const t = telefono(page)
  for (const r of ['Con slancio', 'Fare ordine', '10 minuti']) await t.getByRole('button', { name: r }).click()
  await t.getByRole('button', { name: 'L’ho fatto' }).click()
  await expect(studio(page)).toContainText('Oggi non ha condiviso il check-in.')
  await t.getByRole('button', { name: 'Condividi con Daniela' }).click()
  await expect(studio(page)).toContainText('Oggi si sente con slancio e ha bisogno di fare ordine.')
  await expect(studio(page)).toContainText('Ha fatto «Svuota la testa».')
  await t.getByRole('button', { name: 'Condiviso con Daniela. Annulla' }).click()
  await expect(studio(page)).toContainText('Oggi non ha condiviso il check-in.')
})

test('lo stato resta dopo il ricaricamento e si azzera con «Ricomincia la demo»', async ({ page }) => {
  await telefono(page).getByRole('button', { name: 'Senza energie' }).click()
  await page.reload()
  await expect(telefono(page).getByRole('heading', { name: 'Di cosa hai bisogno davvero?' })).toBeVisible()
  await page.getByRole('button', { name: 'Demo', exact: true }).click()
  await page.getByRole('button', { name: 'Ricomincia la demo' }).click()
  await expect(telefono(page).getByRole('heading', { name: 'Come arrivi, adesso?' })).toBeVisible()
})

test('respiro: 4 cicli, poi il gesto è nel diario', async ({ page }) => {
  test.setTimeout(90_000)
  await page.clock.install()
  await page.goto('./')
  const t = telefono(page)
  for (const r of ['In tensione', 'Rallentare', '2 minuti']) await t.getByRole('button', { name: r }).click()
  await t.getByRole('button', { name: 'Inizia il respiro' }).click()
  await expect(t.getByRole('heading', { name: 'Preparati' })).toBeVisible()
  await expect(page.getByTestId('porta')).toHaveClass(/alta/)
  await page.clock.runFor(1700)
  await expect(t.getByRole('heading', { name: 'Inspira' })).toBeVisible()
  await expect(t.getByText('Respiro 1 di 4')).toBeVisible()
  await page.clock.runFor(4000)
  await expect(t.getByRole('heading', { name: 'Espira' })).toBeVisible()
  await page.clock.runFor(6000 + 3 * 10000)
  await expect(t.getByText('Fatto. È nel tuo diario.')).toBeVisible()
  await expect(page.getByTestId('porta')).not.toHaveClass(/alta/)
})

test('cambiare schermata interrompe il respiro', async ({ page }) => {
  const t = telefono(page)
  for (const r of ['In tensione', 'Rallentare', '2 minuti']) await t.getByRole('button', { name: r }).click()
  await t.getByRole('button', { name: 'Inizia il respiro' }).click()
  await t.getByRole('button', { name: 'Diario' }).click()
  await t.getByRole('button', { name: 'Home' }).click()
  await expect(t.getByRole('button', { name: 'Inizia il respiro' })).toBeVisible()
})

for (const width of [360, 390, 1200]) {
  test(`nessuno scorrimento orizzontale a ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    for (const r of ['In tensione', 'Rallentare', '2 minuti']) await telefono(page).getByRole('button', { name: r }).click()
    const largo = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, ...[...document.querySelectorAll('.schermo')].map((e) => (e.scrollWidth > e.clientWidth ? 9999 : 0))))
    expect(largo).toBeLessThanOrEqual(width)
  })
}

test('i pulsanti del telefono misurano almeno 44 px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const altezze = await telefono(page)
    .getByRole('button')
    .evaluateAll((bs) => bs.map((b) => b.getBoundingClientRect().height))
  for (const h of altezze) expect(h).toBeGreaterThanOrEqual(44)
})

test('senza WebGL restano la scena SVG e le ante in CSS', async ({ page }) => {
  await page.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, tipo: string, ...a: unknown[]) {
      return tipo.includes('webgl') ? null : (orig as (...x: unknown[]) => unknown).call(this, tipo, ...a)
    } as typeof orig
  })
  await page.goto('./')
  const porta = page.getByTestId('porta')
  await expect(porta).not.toHaveClass(/\bgl\b/)
  await expect(porta.locator('canvas')).toHaveCount(0)
  await expect(porta.locator('.anta')).toHaveCount(2)
  await expect(porta.locator('.anta').first()).toBeVisible()
})

test('con movimento ridotto la porta arriva subito alla posizione', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto('./')
  for (const r of ['In tensione', 'Rallentare', '2 minuti']) await telefono(page).getByRole('button', { name: r }).click()
  // Senza animazione l'anta è già fuori: spostata del 94% della sua larghezza.
  const sposta = await page.locator('.anta.sx').evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41 / el.clientWidth)
  expect(sposta).toBeCloseTo(-0.94, 2)
  await ctx.close()
})

test('la Home porta a scheda, lezione e bussola, e la barra dei tab resta in vista', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const t = telefono(page)
  await expect(t.getByRole('navigation', { name: 'Sezioni' }).getByRole('button')).toHaveCount(5)
  await t.getByRole('button', { name: /La prossima lezione/ }).scrollIntoViewIfNeeded()
  await expect(t.getByRole('navigation')).toBeInViewport({ ratio: 1 })
  await t.getByRole('button', { name: /La prossima lezione/ }).click()
  await t.locator('.orari li').first().getByRole('button', { name: 'Prenota' }).click()
  await t.getByRole('button', { name: 'Home' }).click()
  await expect(t.getByRole('button', { name: /La prossima lezione.*In attesa di conferma/ })).toBeVisible()
  await t.getByRole('button', { name: /La tua bussola/ }).click()
  await t.getByRole('button', { name: 'Non ora' }).click()
  await expect(t.getByRole('heading', { name: 'Come arrivi, adesso?' })).toBeFocused()
})

test('da computer la vista trainee usa tutta la larghezza, porta accanto al gesto', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 900 })
  const app = (await telefono(page).boundingBox())!
  const porta = (await page.getByTestId('porta').boundingBox())!
  const titolo = (await telefono(page).getByRole('heading', { name: 'Come arrivi, adesso?' }).boundingBox())!
  expect(app.width).toBeGreaterThan(1000)
  expect(porta.height).toBeGreaterThan(600)
  expect(titolo.x).toBeGreaterThan(porta.x + porta.width)
})
