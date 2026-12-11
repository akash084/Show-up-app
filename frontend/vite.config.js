import process from 'node:process'
import { copyFileSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// Where the site is served from. "/" locally; the GitHub Pages workflow builds with BASE_PATH=/Show-up-app/.
// The app reads it back as import.meta.env.BASE_URL (src/lib/paths.js).
const base = process.env.BASE_PATH || '/'

/**
 * GitHub Pages has no fallback for client-side routes: /Show-up-app/climb/read is not a file, so it serves 404.html.
 * Making 404.html a copy of index.html loads the app there too, and the app shows the page from the URL.
 */
const spaFallback = () => {
  let outDir = 'dist'
  return {
    name: 'spa-404-fallback',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      copyFileSync(resolve(outDir, 'index.html'), resolve(outDir, '404.html'))
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [react(), tailwindcss(), spaFallback()],
})
