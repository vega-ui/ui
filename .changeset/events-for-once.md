---
'@vega-ui/core': patch
---

`eventsFor` computes the DOM events of a widget's input list once and returns the same array afterwards, so a component re-render or a new connection of a widget of the same kind no longer walks the event table again.
