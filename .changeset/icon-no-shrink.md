---
"@vega-ui/react": patch
---

`Icon` has `flex-shrink: 0`, so in a flex row next to long text or in a tight button it keeps its size instead of being squeezed, down to zero width in the worst case. `AlertIcon`, `AccordionIcon` and `MenuItemIndicator` no longer set it themselves.
