import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    rollupOptions: {
      input: { react: resolve(import.meta.dirname, 'index.html'), plain: resolve(import.meta.dirname, 'plain.html') },
    },
  },
})
