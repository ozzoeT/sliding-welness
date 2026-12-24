// Per i test nel browser: build normale su :4173 e build protetta su :4175.
// La password qui è solo per i test, non è quella della demo pubblicata.
import { execSync } from 'node:child_process'
import { preview } from 'vite'

export const PASSWORD_TEST = 'solo-per-i-test-e2e'

execSync('npm run build', { stdio: 'inherit' })
execSync('node scripts/proteggi.mjs dist dist-protetto', { stdio: 'inherit', env: { ...process.env, SITE_PASSWORD: PASSWORD_TEST } })
await preview({ preview: { port: 4173, strictPort: true }, build: { outDir: 'dist' } })
await preview({ preview: { port: 4175, strictPort: true }, build: { outDir: 'dist-protetto' } })
console.log('Pronto: http://localhost:4173/sliding-welness/ e http://localhost:4175/sliding-welness/')
