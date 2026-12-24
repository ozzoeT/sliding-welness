import type { Page } from '@playwright/test'

// Le due viste restano nella pagina, ma se ne vede una alla volta.
export const telefono = (p: Page) => p.locator('.telefono')
export const studio = (p: Page) => p.locator('.studio')

export async function come(p: Page, chi: 'trainee' | 'Daniela') {
  const b = p.getByRole('button', { name: `Vedi come ${chi}` })
  if ((await b.getAttribute('aria-pressed')) !== 'true') await b.click()
}
