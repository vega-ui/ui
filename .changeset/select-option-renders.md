---
'@vega-ui/widgets': minor
'@vega-ui/react': patch
---

- `@vega-ui/widgets/select` exports `selectedOptionPart`, keyed by the value of an option, which notifies only the options the selection leaves and reaches.
- `Select` no longer renders every `SelectOption` when it opens, closes or changes its value: only the option the selection leaves and the one it reaches render, and the copy of the selected option in `SelectValue` mounts without rendering the other options again.
