import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// Library build of src/components -> dist/index.es.js + dist/style.css.
// Used by design-sync; the app itself still builds with vite.config.js.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    lib: { entry: 'src/library.js', formats: ['es'], fileName: () => 'index.es.js' },
    cssCodeSplit: false,
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime'],
      output: { assetFileNames: 'style[extname]' },
    },
  },
})
