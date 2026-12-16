---
'@vega-ui/widgets': patch
---

Grid cells and tree items watch the declared options instead of all of them, so a parent passing a new callback or a controlled value on every render no longer updates every cell. Day, month and year picker cells now watch what they depend on as grid cells do, so an arrow key updates only the cells whose tab stop or selection changes, including the cells of other months that show a selected date.
