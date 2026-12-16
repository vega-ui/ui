---
'@vega-ui/core': patch
'@vega-ui/widgets': patch
'@vega-ui/react': patch
'@vega-ui/utils': patch
'@vega-ui/hooks': patch
'@vega-ui/i18n': patch
'@vega-ui/icons': patch
---

The packages no longer ship source maps, which halves what an install downloads: `@vega-ui/react` packs to 252 KB instead of 466 KB, `@vega-ui/widgets` to 91 KB instead of 263 KB and `@vega-ui/icons` to 384 KB instead of 788 KB. The published JavaScript stays unminified and readable.
