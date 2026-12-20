import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { pagesAiDevPlugin } from './vite-plugin-ai'

export default defineConfig({
  plugins: [react(), tailwindcss(), pagesAiDevPlugin()],
})
