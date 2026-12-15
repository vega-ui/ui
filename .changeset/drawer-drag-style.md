---
'@vega-ui/react': patch
---

Dragging a `Drawer` no longer recomputes the styles of its content on every frame: the drag offset stays on the drawer element. With 1000 elements inside, a drag frame takes 14 µs of style work instead of 838 µs in Chromium, 120 µs instead of 695 µs in Firefox and 60 µs instead of 2840 µs in Safari.
