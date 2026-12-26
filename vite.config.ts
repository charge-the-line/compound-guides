import { defineConfig } from 'vite'

export default defineConfig({
  // Relative addresses, so the build works in a folder of a site.
  base: './',
  // The exercise data is served as it is, under data/.
  publicDir: 'public',
  build: { outDir: 'docs', emptyOutDir: true, chunkSizeWarningLimit: 900 },
})
