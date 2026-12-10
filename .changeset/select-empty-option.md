---
"@vega-ui/widgets": minor
"@vega-ui/react": patch
---

- `@vega-ui/widgets`: `isEmptyOf` tells whether a select has no value: no value at all, or only `''` while no option has it, also in a `multiple` select.
- `@vega-ui/react`: `SelectValue` shows the label of a selected option with the value `''` instead of the placeholder and that label together, like a native select. Without such an option, `''` still shows the placeholder.
