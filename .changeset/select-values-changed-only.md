---
'@vega-ui/core': patch
---

Selecting values in a select part looks each option up in a set of the values and writes only the options whose selection changes, so a hidden select of many options with many of them selected updates in linear time.
