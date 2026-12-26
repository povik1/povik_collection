import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { pagesBase } from './src/paths'

// Relative URLs also work in a local preview or a repository served at a subpath.
export default defineConfig({
  base: pagesBase(process.env.PAGES_BASE),
  plugins: [react()],
})
