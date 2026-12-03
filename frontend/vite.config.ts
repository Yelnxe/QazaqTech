import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  base: '/QazaqTech/',
  // tailwindcss() turns the Tailwind classes into real CSS.
  // Without it the page is white and unstyled.
  plugins: [react(), tailwindcss()],
})
