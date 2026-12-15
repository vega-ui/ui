---
'@vega-ui/core': patch
'@vega-ui/widgets': patch
'@vega-ui/react': patch
---

Options of a Listbox, a Select and a Combobox no longer render when the selection changes. Their `aria-selected` is written to the page directly, only on the options whose selection changed, like the active option already was, and an option no longer subscribes to the list on mount. Moving through a Listbox of 10000 options with the arrow keys takes 17 ms a key instead of 59 on a slow device, and mounting 1000 Selects takes 154 ms instead of 175 with a fifth less memory.
