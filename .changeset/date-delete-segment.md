---
"@vega-ui/widgets": patch
"@vega-ui/react": patch
"@vega-ui/utils": patch
---

`DateField`, `TimeField`, `DateTimeField`, `DateRangeField` and `MonthField`: a deletion in the middle of the text puts `_` in place of the digits it takes, so no other digit moves and one digit can be changed without retyping the rest: Backspace after `3` in `20.03.2024` gives `20.0_.2024`, and typing `4` gives `20.04.2024`. While a `_` is left, the value is empty and the field is invalid, as with any incomplete date. Before, the date turned into another one (`05.01.2024` → `01.01.2024`) or the next segments shifted into the deleted one. A deletion at the end of the text works as before, and `_` left at the end is dropped.

`normalizeTemplateDate` leaves a segment with a character other than a digit as it is, and `stepTimeSegment` counts such a character as zero.
