# CV site

A single-page React (Vite) site for a CV, deployed to GitHub Pages.

## Edit the content
All CV content is in `src/data-provider/resume.json`, in the [JSON Resume](https://jsonresume.org/schema) format. Edit it and push.

## Run locally
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs to dist/
```

## Deploy to GitHub Pages
1. Push this folder to a GitHub repo, on the `main` branch.
   - Repo named `<username>.github.io` → site at `https://<username>.github.io/`
   - Any other name, e.g. `cv` → site at `https://<username>.github.io/cv/`
2. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Every push to `main` builds and deploys via `.github/workflows/deploy.yml`.
   The base path is detected automatically for both repo types.

"Download PDF" uses the browser's print dialog with a print-friendly stylesheet.

## PDF version
`public/<Name>_CV.pdf` is generated from `src/data-provider/resume.json` (layout in `scripts/generate-pdf.mjs`):
- automatically while `npm run dev` is running, every time you save resume.json
- on every `npm run build` (so the deployed site always has a fresh PDF)
- manually with `npm run pdf`

The "Download PDF" button links to that file. Commit the regenerated PDF together with resume.json.
