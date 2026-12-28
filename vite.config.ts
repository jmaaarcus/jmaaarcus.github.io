import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwind()],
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
