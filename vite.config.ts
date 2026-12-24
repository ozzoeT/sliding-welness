import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages pubblica il sito sotto /sliding-welness/
export default defineConfig({
  base: '/sliding-welness/',
  plugins: [react()],
  build: {
    // Un solo file JavaScript: scripts/proteggi.mjs lo cifra intero con la password.
    rolldownOptions: { output: { codeSplitting: false } },
    // Tutto in un file: circa 510 kB, 170 kB compressi. Per una demo va bene.
    chunkSizeWarningLimit: 700,
  },
  test: { include: ['src/**/*.test.ts', 'scripts/**/*.test.mjs'] },
})
