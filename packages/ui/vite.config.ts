import { defineConfig } from 'vite'
import svgr from 'vite-plugin-svgr'
import react from '@vitejs/plugin-react'
import dts from 'vite-plugin-dts'
import preserveDirectives from 'rollup-preserve-directives'
import tsconfigPaths from 'vite-tsconfig-paths';
import { resolve } from 'node:path';
import { globSync } from 'node:fs';
import * as packageJson from './package.json';
import { componentStyles } from './componentStyles';

// https://vite.dev/config/
export default defineConfig({
  base: '/',
  plugins: [
    react(),
    tsconfigPaths({ root: '../../' }),
    dts({
      insertTypesEntry: true,
      tsconfigPath: resolve(__dirname, 'tsconfig.app.json'),
      exclude: ['**/*/**.stories.(tsx|ts)', '**/*/__tests__/'],
    }),
    svgr({
      svgrOptions: {
        ref: true,
      }
    }),
    componentStyles(resolve(__dirname, 'src')),
  ],
  build: {
    target: 'es2022',
    cssTarget: ['es2020', 'edge88', 'firefox78', 'chrome87', 'safari14'],
    sourcemap: true,
    lib: {
      formats: ['es'],
      entry: [resolve(__dirname, 'src/index.ts'), ...globSync('src/**/*/index.ts', { exclude: (path) => path.includes('__tests__') })],
      fileName: (_, entryName) => {
        const path = `${entryName}.js`
        return path.startsWith('src') ? path.replace('src/', '') : path;
      },
      cssFileName: 'index',
      name: 'VegaUI',
    },
    chunkSizeWarningLimit: 10000,
    rollupOptions: {
      external: [...Object.keys(packageJson.dependencies).map((name) => new RegExp(`^${name}(/|$)`)), ...Object.keys(packageJson.peerDependencies), 'react/jsx-runtime'],
      plugins: [
        preserveDirectives()
      ],
      output: {
        preserveModules: true,
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          'react/jsx-runtime': 'react/jsx-runtime',
        },
      },
    },
  },
})
