import { defineConfig } from 'vite'
import { readFile, writeFile } from 'node:fs/promises'
import { siteConfig } from './src/config/site.js'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'public-canonicals',
      apply: 'build',
      async writeBundle({ dir }) {
        // Direct requests need the right canonical before React takes over.
        const html = await readFile(dir + '/index.html', 'utf8')
        const origin = siteConfig.websiteUrl
        if (!html.includes('rel="canonical" href="' + origin + '"')) {
          throw new Error('Homepage canonical does not match the public site')
        }
        for (const route of ['privacy', 'terms', 'support', 'contact']) {
          const page = html.replaceAll(origin + '"', origin + '/' + route + '"')
          await writeFile(dir + '/' + route + '.html', page)
        }
      },
    },
  ],
})
