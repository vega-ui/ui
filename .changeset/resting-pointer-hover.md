---
'@vega-ui/core': patch
'@vega-ui/react': patch
---

A pointer move the browser sends when the page changes under a resting pointer no longer counts as hover, so the arrow keys in `Listbox`, `Select`, `Combobox` and `Menu` are not overridden by the option under a pointer that did not move.
