import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwind()],
  build: {
    target: 'es2022',
    rolldownOptions: {
      output: {
        assetFileNames: ({ names }) =>
          names.includes('essay.pdf') ? 'docs/essay.pdf' : 'assets/[name]-[hash][extname]',
        codeSplitting: { groups: [{ name: 'engine', test: /node_modules\/three\// }] },
      },
    },
    chunkSizeWarningLimit: 650,
  },
})
