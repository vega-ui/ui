---
'@vega-ui/core': patch
---

Disconnecting a widget aborts its listeners with a plain reason instead of a new `AbortError`, whose stack trace took most of the time of unmounting a component.
