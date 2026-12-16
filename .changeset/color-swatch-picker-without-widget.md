---
"@vega-ui/react": patch
---

`ColorSwatchPicker` no longer creates a widget: each swatch reads its checked state from the picker value, or from the enclosing `ColorPicker`, and keeps the native default of its input at that state so a form reset keeps it. Behavior and API are unchanged; a swatch still renders only when its own checked state changes. Mounting 100 pickers on a slow device takes 31 ms instead of 39, with 40% less memory.
