---
"@vega-ui/core": minor
"@vega-ui/widgets": patch
---

- `@vega-ui/core`: `pointer.down` carries `disabled` when the press lands on a native control disabled by its own `disabled` or by a `<fieldset disabled>`. The browser sends such a control pointer events but no click, so a press there still starts a drag, as on the handle of a `Sheet`, but activates nothing.
- `@vega-ui/widgets`: a `Select` in a disabled fieldset no longer opens on a press, like a native `<select>`.
