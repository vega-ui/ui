---
"@vega-ui/widgets": patch
"@vega-ui/react": patch
---

Stepping an empty `NumberField` starts from zero like a native number input: the arrows, the buttons and the wheel give `1` or `-1` (one `step` away), kept within `min` and `max`. The first step used to only fill in zero or `min`.
