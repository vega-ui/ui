---
"@vega-ui/react": patch
---

`ListboxHiddenSelect` and `SelectHiddenSelect` disable the hidden option of a value only when every option with that value is disabled, so a form submits a value the user picked from an enabled option even when an earlier option with the same value is disabled. The hidden option takes the label of that enabled option.
