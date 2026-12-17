---
'@vega-ui/react': minor
'@vega-ui/theme-core': minor
---

- The fill state tokens are renamed by strength instead of state: `--fills-<level>-hover` is now `--fills-<level>-strong` and `--fills-<level>-active` is now `--fills-<level>-stronger`, for `primary`, `secondary`, `tertiary` and `quaternary`. The old names are removed; replace them in your CSS and theme overrides.
- In the light theme `--fills-tertiary` is stronger than `--fills-quaternary` (7% instead of 4%), so the fill steps differ in both themes.
- `Button` takes `variant='neutral'`. Its `ghost` rests on `--fills-tertiary`, the fill of text fields, and every appearance uses `--fills-tertiary-strong` on hover and `--fills-tertiary-stronger` on press; `fill` is a solid gray with inverse text.
- `Radio` and `Switch` no longer shrink in a flex row next to long text, matching the native radio.
