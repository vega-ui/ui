---
"@vega-ui/react": patch
---

`Meter` reports its value like a native `<meter>`: `aria-valuenow` is clamped into `min` and `max`, a `max` below `min` is raised to it, and `value` is optional with `0` by default. The meter docs say to name it with `aria-label` or `aria-labelledby`, since `<label for>` names only native controls.
