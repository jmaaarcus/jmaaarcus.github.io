import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { defineConfig, type PreviewServer, type ViteDevServer } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { BASE_PATH, ROUTES } from './sites/lilypad/site.config'

const productPages = new Set([
  '/koala',
  ...ROUTES.map(({ path }) => BASE_PATH.slice(0, -1) + (path === '/' ? '' : path)),
])
const essayPath = 'docs/essay.pdf'
const essayVersion = createHash('sha256').update(readFileSync(essayPath)).digest('hex').slice(0, 12)
// Checkout resets file timestamps. Use the commit that actually changed the paper.
const essayUpdatedAt = spawnSync('git', ['log', '-1', '--format=%cI', '--', essayPath], {
  encoding: 'utf8',
}).stdout?.trim()
if (process.env.GITHUB_ACTIONS && !essayUpdatedAt) {
  throw new Error('Missing Git history for ' + essayPath)
}

// Serve the same directory indexes as GitHub Pages, including deep links without a trailing slash.
function productRoutes(server: ViteDevServer | PreviewServer) {
  server.middlewares.use((req, _res, next) => {
    const path = req.url?.split('?')[0].replace(/\/$/, '')
    if (path && productPages.has(path)) req.url = path + '/index.html'
    next()
  })
}

export default defineConfig({
  // Shared components live in the Lilypad subtree, which has its own dependencies.
  resolve: { dedupe: ['react', 'react-dom', '@phosphor-icons/react'] },
  define: {
    'import.meta.env.VITE_ESSAY_VERSION': JSON.stringify(essayVersion),
    'import.meta.env.VITE_ESSAY_UPDATED_AT': JSON.stringify(essayUpdatedAt || ''),
  },
  plugins: [
    react(),
    tailwind(),
    {
      name: 'product-pages',
      configureServer: productRoutes,
      configurePreviewServer: productRoutes,
    },
  ],
  build: {
    target: 'es2022',
    rolldownOptions: {
      input: ['index.html', 'koala/index.html'],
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
