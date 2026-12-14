---
'@vega-ui/widgets': patch
---

The listbox option part declares that it depends on the active option and the selected options, and the grid cell part on the tab stop and the selected cells, so only the items they name are notified. A grid in `range` selection or with `unitOf` notifies every cell when its value changes, since a change there can move the edges of a range.
