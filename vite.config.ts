import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    react()
  ],
  resolve: {
    alias: {
      '@aviatur': fileURLToPath(new URL('./src/aviatur', import.meta.url)),
      '@shared': fileURLToPath(new URL('./src/shared', import.meta.url)),
      '@mi-cuenta': fileURLToPath(new URL('./src/mi-cuenta', import.meta.url)),
      '@products': fileURLToPath(new URL('./src/products', import.meta.url)),
    },
  },
})
