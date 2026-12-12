---
"@vega-ui/react": patch
---

`Calendar` days are square, 32, 38 or 44px like the controls of the same size, instead of wider than tall: the calendar no longer adds room for a gap between the days that the days stretched into, so it is narrower. The weekday row is as tall as its text instead of a fixed 36px, so it reads as a label over the day grid. `CalendarViewButton` has the same space on its sides as above and below its text instead of half its height, so the month and the year read as a pair, the arrows have room at the edges of the header and the header no longer makes the calendar wider than its days. `CalendarHeader` and `CalendarContent` lose their 4px padding, so the arrows line up with the first and the last column of days.
