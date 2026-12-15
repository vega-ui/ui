---
'@vega-ui/core': patch
---

A widget definition computes the DOM events of its inputs once, in `widget.heard`, so a component re-render or a new connection of a widget of the same kind no longer walks the event table again. `eventsFor` is removed: read `widget.heard.events` instead.
