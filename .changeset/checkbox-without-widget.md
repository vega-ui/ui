---
"@vega-ui/react": patch
---

`CheckboxInput` no longer creates a widget: it only wrote the native `indeterminate` property, which is now set directly when the prop changes. Behavior and API are unchanged. Mounting 1000 checkboxes on a slow device takes 95 ms instead of 122, each checkbox holds a third of the memory, and the `Checkbox` entry is 1.4 KB gzipped instead of 9.1.
