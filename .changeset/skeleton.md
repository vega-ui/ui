---
'@vega-ui/react': minor
---

Add `Skeleton`, a placeholder for content that is still loading. Wrap the real content, or put `asChild` on a control such as `Button`, `Avatar` or `TextField`, and it is covered by a fill of the same shape, hidden from assistive technologies and made inert while `loading` is true. An empty `Skeleton` is a `<span>` you size yourself. The placeholder appears after a short delay so fast loads don't flash, and its pulse stops under reduced motion. Mark the loading region with `aria-busy`.
