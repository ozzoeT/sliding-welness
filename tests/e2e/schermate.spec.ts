import { test } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

// Screenshot affiancati di app e prototipo, da confrontare a occhio.
// Si lancia con: npx playwright test schermate --grep @schermate
const PROTOTIPO = pathToFileURL(resolve('prototipo/index.html')).href
const DIR = 'tests/e2e/__screens__'

// Due pagine, prototipo compreso, con i caratteri da caricare: su una macchina carica serve margine.
test.describe.configure({ timeout: 90_000 })

const passi: { nome: string; risposte: string[]; poi?: string; bussola?: boolean }[] = [
  { nome: '0-bussola', risposte: [], bussola: true },
  { nome: '1-inizio', risposte: [] },
  { nome: '2-seconda', risposte: ['In tensione'] },
  { nome: '3-gesto', risposte: ['In tensione', 'Rallentare', '2 minuti'] },
  { nome: '4-diario', risposte: ['In tensione', 'Rallentare', '2 minuti'], poi: 'Diario' },
  { nome: '5-movimento', risposte: [], poi: 'Movimento' },
  { nome: '6-tavola', risposte: [], poi: 'Tavola' },
]

for (const width of [390, 1200]) {
  for (const p of passi) {
    test(`${p.nome} a ${width} px @schermate`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      for (const [chi, url] of [
        ['app', './'],
        ['prototipo', PROTOTIPO],
      ] as const) {
        await page.goto(url)
        await page.evaluate(() => localStorage.clear())
        await page.reload()
        await page.evaluate(() => document.fonts.ready)
        const t = page.locator('section[aria-label="App cliente"]')
        // Il prototipo non ha la bussola: nell'app la si salta, tranne nella schermata che la mostra.
        if (chi === 'app' && !p.bussola) await t.getByRole('button', { name: 'Salta per ora' }).click()
        for (const r of p.risposte) await t.getByRole('button', { name: r, exact: true }).click()
        if (p.poi) await t.getByRole('button', { name: p.poi, exact: true }).click()
        await page.waitForTimeout(1400)
        await page.screenshot({ path: `${DIR}/${width}-${p.nome}-${chi}.png` })
      }
    })
  }
}
