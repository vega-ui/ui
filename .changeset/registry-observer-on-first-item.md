---
'@vega-ui/core': patch
---

A widget without items no longer creates a `MutationObserver` to follow the order of its items: the observer starts with the first item.
