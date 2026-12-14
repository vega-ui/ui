---
'@vega-ui/react': patch
---

A collection item renders again only when its own output can change. An arrow key in a `Listbox`, `Select` or `Combobox` list no longer makes every option compute its attributes, only the option that was active and the one that becomes active.
