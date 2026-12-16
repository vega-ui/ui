/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import { resolve } from 'path'
import dts from 'vite-plugin-dts'
import tsconfigPaths from 'vite-tsconfig-paths';

// https://vite.dev/config/
export default defineConfig({
  base: '/',
  plugins: [
    tsconfigPaths({ root: '../../' }),
    dts({
      insertTypesEntry: true,
      tsconfigPath: resolve(__dirname, 'tsconfig.app.json'),
      compilerOptions: { rootDir: resolve(__dirname, 'src') },
    }),
  ],
  build: {
    target: 'es2022',
    lib: {
      formats: ['es'],
      entry: resolve(__dirname, './src/index.ts'),
      fileName: (_, entryName) => {
        return `${entryName}.js`;
      },
      name: 'VegaUI',
    },
    chunkSizeWarningLimit: 10000,
    rollupOptions: {
      external: [/^libphonenumber-js(\/|$)/],
      output: {
        preserveModules: true,
      },
    },
  },
  test: {
    env: { LANG: 'en_US.UTF-8', TZ: 'UTC' },
  },
})
