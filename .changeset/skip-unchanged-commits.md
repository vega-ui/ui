---
'@vega-ui/core': patch
---

A widget skips its invariants when an input leaves the state as it was, and a connected widget repaints its elements only when an input changes the state. Hovering, unhandled keys and other inputs that a widget passes no longer walk every element of a large grid or list.
