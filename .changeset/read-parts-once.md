---
'@vega-ui/react': patch
---

Components read each of their parts once when they mount: a part is read again after the commit only when the widget state changed in between. Mounting 1000 `Select` components takes about 8 ms less.
