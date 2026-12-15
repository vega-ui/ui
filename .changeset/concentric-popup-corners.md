---
"@vega-ui/react": patch
---

The corners of `SelectListbox` follow the corners of its options: its radius is the radius of an option plus its padding, so it is rounder than the trigger. Its padding drops from `--spacing-4` to `--spacing-3` and the gap between options from `--spacing-3` to `--spacing-2`, enough to keep a hovered option apart from the selected one.
