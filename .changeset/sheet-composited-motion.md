---
'@vega-ui/react': patch
---

`Sheet` slides in and out on the compositor: opening needs 12 main-thread frames instead of 34 and closing 10 instead of 31, with the same path and timing.
