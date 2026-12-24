import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages pubblica il sito sotto /sliding-welness/
export default defineConfig({
  base: '/sliding-welness/',
  plugins: [react()],
  test: { include: ['src/**/*.test.ts'] },
})
