---
'@vega-ui/core': patch
---

Widgets share one listener per page event. Each widget used to add its own `document` and `window` listeners for form reset, `beforematch`, text selection, window focus and viewport resize, so a page with many Accordions, Tabs, Selects or masked fields kept thousands of them, and mounting and unmounting each widget slowed down as their number grew. Now there is one listener per event for the whole page: unmounting 1000 Accordions takes 23 ms instead of 37, mounting them 111 ms instead of 127.
