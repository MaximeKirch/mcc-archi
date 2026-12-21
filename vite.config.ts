import { defineConfig, type Plugin } from 'vite'
import { devtools } from '@tanstack/devtools-vite'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'

// cssTarget leaves container queries in the range syntax.
const oldContainerQueries: Plugin = {
  name: 'old-container-queries',
  generateBundle(_, bundle) {
    for (const file of Object.values(bundle)) {
      if (file.type !== 'asset' || !file.fileName.endsWith('.css')) continue
      file.source = String(file.source).replace(/(@container[^{]*\()width>=/g, '$1min-width:')
    }
  },
}

const config = defineConfig({
  resolve: { tsconfigPaths: true },
  // iPads before 16.4 drop every `(width >= …)` media query.
  build: { cssTarget: ['safari15', 'chrome100', 'firefox100'] },
  plugins: [
    devtools(),
    nitro({ rollupConfig: { external: [/^@sentry\//] } }),
    tailwindcss(),
    oldContainerQueries,
    tanstackStart(),
    viteReact(),
    babel({ presets: [reactCompilerPreset()] }),
  ],
})

export default config
