---
'@vega-ui/react': patch
---

A collection item renders again only when its own output can change. An arrow key in a `Listbox`, `Select` or `Combobox` list, a `Grid` or a `Tree` no longer makes every item compute its attributes, only the item that was active and the one that becomes active.
