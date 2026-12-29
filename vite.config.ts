import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/* The JSX runtime in src/jsx translates every visible text, see src/i18n.ts. */
export default defineConfig({
  plugins: [react({ jsxImportSource: '@rep-jsx' }), tailwindcss()],
  resolve: { alias: { '@rep-jsx': fileURLToPath(new URL('./src/jsx', import.meta.url)) } },
})
