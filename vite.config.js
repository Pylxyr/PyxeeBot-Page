import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/* GitHub Pages serves a project site from /<repository>/ and a user site (<name>.github.io) from /.
   In Actions the repository name is known, so renaming the repository needs no change here.
   Locally the site is served from /. */
const repo = process.env.GITHUB_REPOSITORY?.split('/')[1]
const base = !repo || repo.toLowerCase().endsWith('.github.io') ? '/' : `/${repo}/`

export default defineConfig({
  plugins: [react()],
  base,
  build: { target: 'es2022' },
})
