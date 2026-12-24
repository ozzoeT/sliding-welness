// Protegge la build con una password.
// Uso: SITE_PASSWORD=… node scripts/proteggi.mjs [cartella-build] [cartella-uscita]
// Cifra JavaScript e CSS dell'app e sostituisce index.html con la pagina d'ingresso.
// La password non è mai nel codice: arriva dalla variabile d'ambiente (in CI, da un secret di GitHub).
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { cifra } from './cifra.mjs'

const [src = 'dist', out = src] = process.argv.slice(2)
const password = process.env.SITE_PASSWORD
if (!password) {
  console.error('Manca SITE_PASSWORD: non pubblico una build senza protezione.')
  process.exit(1)
}
if (password.length < 10) {
  console.error('SITE_PASSWORD troppo corta: usa almeno 10 caratteri.')
  process.exit(1)
}

if (resolve(out) !== resolve(src)) {
  rmSync(out, { recursive: true, force: true })
  cpSync(src, out, { recursive: true })
}

const assets = join(out, 'assets')
const file = readdirSync(assets)
const js = file.filter((f) => f.endsWith('.js'))
const css = file.filter((f) => f.endsWith('.css'))
if (js.length !== 1) {
  console.error(`Attesi 1 file JavaScript in ${assets}, trovati ${js.length}. Controlla codeSplitting in vite.config.ts.`)
  process.exit(1)
}

const testi = {
  js: readFileSync(join(assets, js[0]), 'utf8'),
  css: css.map((f) => readFileSync(join(assets, f), 'utf8')).join('\n'),
}
const pacchetto = await cifra(password, testi)
writeFileSync(join(out, 'app.cifrata.json'), JSON.stringify(pacchetto))
for (const f of [...js, ...css]) rmSync(join(assets, f))

const ingresso = readFileSync(new URL('./ingresso.html', import.meta.url), 'utf8')
writeFileSync(join(out, 'index.html'), ingresso)
if (existsSync(join(out, '404.html'))) rmSync(join(out, '404.html'))

console.log(`Build protetta in ${out}: ${js[0]} e ${css.length} CSS cifrati.`)
