---
"@vega-ui/utils": patch
"@vega-ui/react": patch
---

`parseISODate` accepts the day daylight saving time starts at midnight, like 2025-09-07 in Chile, 2025-03-09 in Cuba or 2025-03-30 in Lebanon: the day has no midnight, so it was rejected as a non-existent date, and calendars and date fields in these time zones could not show or pick it. Such a day now starts at its first hour.
