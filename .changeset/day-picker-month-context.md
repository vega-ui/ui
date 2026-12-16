---
'@vega-ui/react': patch
---

A `DayPicker` keeps its focused month in a context of its own, so moving to another month no longer renders every day cell of the months a scroller already shows, only the cells whose tab stop or selection changes and the month that comes into view.
