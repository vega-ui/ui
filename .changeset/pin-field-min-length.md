---
"@vega-ui/widgets": minor
"@vega-ui/react": minor
---

- `@vega-ui/widgets`: the pin field takes a `minLength` option and makes its input invalid while the code is not empty and shorter than it.
- `@vega-ui/react`: `PinField` takes `minLength`, like a native input. The browser never checks `minLength` of a text the field writes, so a shorter code that is not empty makes `PinFieldInput` invalid through `setCustomValidity`: `:invalid`, `reportValidity()` and the form submit check work, `validity.tooShort` stays `false`. `minLength` is no longer a prop of `PinFieldInput`; set it on `PinField`.
