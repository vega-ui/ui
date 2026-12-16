---
'@vega-ui/theme-core': patch
'@vega-ui/widgets': patch
---

**`import '@vega-ui/theme-core'` type-checks under TypeScript 6.** TypeScript 6 checks side-effect imports by default, and the package shipped only CSS, so the import failed with "Cannot find module or type declarations". The package now ships an empty declaration file for its entry.

**`@vega-ui/widgets` types point at `@vega-ui/core`.** The declarations imported core types from `../../../core/src/index.ts`, a source path that is not published, so every type that came from core resolved to `any` for users. They now import from `@vega-ui/core`.
