---
"@vega-ui/tokens-core": major
---

- **Breaking:** `--default-font-family` is renamed to `--font-family`, next to `--font-size-*` and `--line-height-*`. Set `--font-family` on `:root` to change the font of every component.
- **Breaking:** removes tokens that no component reads, so overriding them changed nothing: `--z-index-overlay`, `--z-index-above`, `--transition-slow-state-delay`, `--default-font-size`, `--default-font-style`, `--default-font-weight`, `--default-line-height`, `--heading-font-size-adjust`, `--heading-font-style` and `--heading-letter-spacing`. Use your own values where your CSS reads them.
