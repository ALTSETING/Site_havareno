import { defineConfig } from 'vite'

export default defineConfig({
  base: process.env.HAVANERO_BASE_PATH || '/',
  plugins: [
    {
      name: 'havanero-static-routes',
      apply: 'build',
      generateBundle: {
        order: 'post',
        handler(_options, bundle) {
          const entry = bundle['index.html']
          if (entry?.type !== 'asset') this.error('The Vite build did not generate index.html.')
          for (const route of ['dostawa', 'menu']) {
            this.emitFile({ type: 'asset', fileName: `${route}/index.html`, source: entry.source })
          }
        },
      },
    },
  ],
})
