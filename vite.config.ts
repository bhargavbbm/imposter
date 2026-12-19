/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { serviceWorkerPlugin } from './build/sw-plugin.ts'
import pkg from './package.json' with { type: 'json' }

/**
 * The code is written against the React API. Production builds swap in Preact's
 * React-compatible runtime, which halves the JavaScript (≈56 KB vs ≈115 KB gzipped)
 * with identical behaviour in our end-to-end tests. Set REACT=1 to ship real React.
 */
const usePreact = process.env.REACT !== '1'

// `vite build` → installable PWA in dist/ (also what Capacitor packages).
// `vite build --mode single` → one self-contained HTML file in dist-single/ for quick sharing.
export default defineConfig(({ mode, command }) => {
  const single = mode === 'single'
  return {
    base: './',
    plugins: [react(), tailwindcss(), single ? viteSingleFile() : serviceWorkerPlugin()],
    define: { __SINGLE_FILE__: JSON.stringify(single), __APP_VERSION__: JSON.stringify(pkg.version) },
    resolve:
      usePreact && command === 'build'
        ? {
            alias: {
              'react-dom/client': 'preact/compat/client',
              'react-dom': 'preact/compat',
              'react/jsx-runtime': 'preact/jsx-runtime',
              'react/jsx-dev-runtime': 'preact/jsx-dev-runtime',
              react: 'preact/compat',
            },
          }
        : undefined,
    build: {
      outDir: single ? 'dist-single' : 'dist',
      target: 'es2020',
      assetsInlineLimit: single ? 100_000_000 : 4096,
    },
    test: {
      include: ['src/**/*.test.ts'],
      environment: 'node',
    },
  }
})
