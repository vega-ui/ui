---
'@vega-ui/core': patch
'@vega-ui/widgets': patch
'@vega-ui/react': patch
'@vega-ui/utils': patch
'@vega-ui/hooks': patch
'@vega-ui/i18n': patch
'@vega-ui/icons': patch
---

The packages are built for ES2022 instead of ES2020, so class fields and other syntax ship as written instead of transpiled: `Toggle` takes 9.2 KB gzip instead of 9.5, `Select` 20.3 instead of 20.7 and `Calendar` 32.1 instead of 32.8. Every browser that supports the components already supports ES2022. The CSS output does not change.
