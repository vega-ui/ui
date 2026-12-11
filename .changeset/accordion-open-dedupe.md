---
"@vega-ui/react": patch
---

Accordion no longer adds an already expanded value to `expanded` again, so `onChangeExpanded` never receives duplicates.
