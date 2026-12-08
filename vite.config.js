import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { readFileSync } from 'node:fs'
import { generatePdf, resumePath, pdfFileName } from './scripts/generate-pdf.mjs'

// Regenerates public/<Name>_CV.pdf from resume.json:
// on `npm run dev` start, every time resume.json is saved while dev runs, and on `npm run build`.
function cvPdf() {
  const run = async (log) => {
    try {
      const out = await generatePdf()
      log?.info(`[cv-pdf] ${path.basename(out)} updated`, { timestamp: true })
    } catch (e) {
      log?.error(`[cv-pdf] failed: ${e.message}`)
    }
  }
  let logger
  return {
    name: 'cv-pdf',
    configResolved(config) {
      logger = config.logger
    },
    async buildStart() {
      await run(logger)
    },
    configureServer(server) {
      server.watcher.add(resumePath)
      server.watcher.on('change', (file) => {
        if (path.resolve(file) === resumePath) run(server.config.logger)
      })
    },
  }
}

const resume = JSON.parse(readFileSync(resumePath, 'utf8'))

// GitHub Pages base path:
// - User site (username.github.io repo): '/'
// - Project site (any other repo name): '/<repo-name>/'
// The deploy workflow sets BASE_PATH automatically, so you rarely need to touch this.
export default defineConfig({
  plugins: [react(), cvPdf()],
  base: process.env.BASE_PATH || '/',
  define: {
    __BUILD_DATE__: JSON.stringify(new Date().toISOString()),
    __CV_PDF__: JSON.stringify(pdfFileName(resume)),
  },
})
