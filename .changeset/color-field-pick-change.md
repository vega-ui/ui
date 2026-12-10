---
"@vega-ui/widgets": minor
"@vega-ui/react": patch
---

- `@vega-ui/widgets`: masked fields take a `preview` command that writes a picked value with `input` only and a `commitPreview` command that commits it like leaving the field; the color field exports them as `PREVIEW_COLOR` and `COMMIT_PREVIEWED_COLOR`. The color widget calls a new `onCommitValue` option when a part inside it commits its value with a native `change`.
- `@vega-ui/react`: a `ColorField` fires `input` on its input at every step of a pick from the popover and `change` once the part commits it, like a native color input: once a drag is released, on every key step, like a native range, and on a picked swatch, where it fired `change` at every step of a drag.
