---
'@vega-ui/theme-core': patch
---

The theme ships as one stylesheet with the tokens inside, so a page loads it in a single request instead of a chain of `@import`s. It now also works from a plain `<link>`, without a bundler: before, the browser could not resolve the `@vega-ui/tokens-core` import and the palette variables stayed undefined. The values are unchanged.
