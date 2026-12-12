---
"@vega-ui/react": patch
---

`FieldsetLegend` adds your `className` to its own class instead of replacing it, so a class of yours no longer brings back the native side padding of the legend.
