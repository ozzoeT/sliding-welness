# Sliding Wellness · demo

Concept di webapp per l'area benessere di Sliding Doors Consulting. Tutti i dati sono di esempio.
Riferimento visivo: `prototipo/index.html`.

## Comandi

```sh
npm install
npm run dev       # sviluppo
npm test          # test della logica (Vitest)
npm run e2e       # test nel browser e screenshot app/prototipo in tests/e2e/__screens__
npm run build     # build per GitHub Pages
```

Prima volta con i test nel browser: `npx playwright install chromium`.

## Pubblicazione

Ogni push su `main` pubblica la demo su GitHub Pages con `.github/workflows/pages.yml`.
In GitHub: Settings → Pages → Source: «GitHub Actions».
