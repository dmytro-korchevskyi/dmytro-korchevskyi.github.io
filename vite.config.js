import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages base path:
// - User site (username.github.io repo): '/'
// - Project site (any other repo name): '/<repo-name>/'
// The deploy workflow sets BASE_PATH automatically, so you rarely need to touch this.
export default defineConfig({
  plugins: [react()],
  base: process.env.BASE_PATH || '/',
  define: { __BUILD_DATE__: JSON.stringify(new Date().toISOString()) },
})
