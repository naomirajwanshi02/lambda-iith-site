import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // relative asset paths so the build works under /lambda-iith-site/ on GitHub Pages
  base: './',
  // keep CSS comments: Hallmark's stamp and waivers live at the top of the stylesheet
  build: { cssMinify: false },
})
