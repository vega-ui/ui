---
"@vega-ui/utils": patch
---

`parseISODate` checks a date with `isISODate` instead of its own copy of the check, so a bundle with both carries the check once.
