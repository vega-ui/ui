---
'@vega-ui/react': minor
---

Add `Breadcrumb`: a `<nav>` landmark, whose `size` sets the text size, with `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink` (a `Link` underlined only on hover; `current` marks the page with `aria-current='page'` and drops the underline, `asChild` for router links or a `<button>`) and `BreadcrumbSeparator`, an `<li>` hidden from assistive technologies around the glyph you pass. The trail stays on one line and shortens long names with an ellipsis.

`Link` takes its colors from `--link-color`, `--link-hover-color` and `--link-decoration-color` (the underline at rest), so a link can be recolored without overriding its rules.
