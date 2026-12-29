import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { BASE_PATH, ROUTES } from './sites/lilypad/site.config'

const lilypadPages = new Set(ROUTES.map(({ path }) => BASE_PATH.slice(0, -1) + (path === '/' ? '' : path)))
const essayVersion = createHash('sha256').update(readFileSync('docs/essay.pdf')).digest('hex').slice(0, 12)

export default defineConfig({
  define: { 'import.meta.env.VITE_ESSAY_VERSION': JSON.stringify(essayVersion) },
  plugins: [
    react(),
    tailwind(),
    {
      name: 'lilypad-pages',
      // In dev, Vite's public directory only serves exact filenames.
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          const path = req.url?.split('?')[0].replace(/\/$/, '')
          if (path && lilypadPages.has(path)) req.url = path + '/index.html'
          next()
        })
      },
    },
  ],
  build: {
    target: 'es2022',
    rolldownOptions: {
      output: {
        assetFileNames: ({ names }) => {
          if (names.some((name) => name.endsWith('.pdf'))) return 'docs/[name][extname]'
          if (names.includes('pdf.worker.min.mjs')) return 'assets/pdf.worker-[hash].js'
          return 'assets/[name]-[hash][extname]'
        },
        codeSplitting: { groups: [{ name: 'engine', test: /node_modules\/three\// }] },
      },
    },
    chunkSizeWarningLimit: 650,
  },
})
