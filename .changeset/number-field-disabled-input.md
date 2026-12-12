---
"@vega-ui/widgets": patch
"@vega-ui/react": patch
---

- `@vega-ui/widgets`: a number field does not step while its input is disabled, as it already does while the input is read-only.
- `@vega-ui/react`: `NumberFieldIncrementButton` and `NumberFieldDecrementButton` are disabled when `NumberFieldInput` is disabled, not only when `NumberField` is, like the spin buttons of a native number input.
