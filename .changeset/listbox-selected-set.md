---
'@vega-ui/widgets': patch
---

A listbox with multiple selection looks an option up among the selected values in constant time, so rendering many options with many of them selected no longer grows with the square of their number.
