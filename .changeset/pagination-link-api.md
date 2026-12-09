---
'@vega-ui/react': major
---

Rebuild `Pagination` as navigation with links.

BREAKING CHANGE: 🧨

- `Pagination` renders a `<nav>` instead of a `<ul>`, and its `ref` points to it. Name it with `aria-label`
- New `PaginationList` renders the `<ul>`, and `PaginationItem` now renders the `<li>`
- New `PaginationLink` replaces the button-based `PaginationItem`: it renders an `<a>`, `current` sets `aria-current='page'`, `appearance` replaces the default look (`fill` for the current page, `transparent` for the others), and `asChild` renders a router link or a `<button>` instead
- `Pagination` sets `--pagination-link-size`, `--pagination-font-size` and `--pagination-color` for `size` and `variant` (`data-size` and `data-variant` on the `<nav>`), and `PaginationItem` gives its content the font and color of a link, centers it and is at least `--pagination-link-size` wide, so `<PaginationItem aria-hidden>…</PaginationItem>` marks skipped pages like a link
- Removed `PaginationListItem`, `PaginationTriggerIconButton` and `PaginationText`. Use `PaginationLink` with an `Icon` and an `aria-label` for the arrows, and `Text` for the status
