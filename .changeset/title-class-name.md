---
"@vega-ui/react": patch
---

`AlertTitle` and `FieldsetLegend` add your `className` to their own class instead of replacing it, so a class of yours no longer brings back the taller line of the title or the native side padding of the legend.
