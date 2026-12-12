---
"@vega-ui/theme-core": major
---

- **Breaking:** `.light` and `.dark` set `color: var(--text-color)`, `font-family: var(--font-family)` and the `body` text style (16px on a 26px line), so text inside the themed element inherits them. `Text` and `Heading` no longer set these themselves. A custom theme class used instead of `.light` or `.dark` sets them too, or goes next to one of them.
- The theme defines the VegaUI text styles: tokens `--text-<style>-font-size`, `--text-<style>-line-height`, `--text-<style>-font-weight` and `--text-<style>-letter-spacing` for `caption`, `body-sm`, `body`, `body-lg`, `label-sm`, `label`, `label-lg`, `title-sm`, `title`, `title-lg`, `heading-sm`, `heading`, `heading-lg` and `display`, and a zero-specificity rule for each on `[data-text-style]`, which any element can use. `title-*`, `heading-*` and `display` use `--heading-font-family`.
- The theme defines controls per size: `--control-<size>-height` (32, 38 and 44px from the spacing tokens), `--control-<size>-font-size` and `--control-<size>-line-height` for `sm`, `md` and `lg`, separate from the text styles.
