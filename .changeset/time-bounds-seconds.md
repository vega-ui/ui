---
"@vega-ui/widgets": patch
"@vega-ui/react": patch
---

`TimeField` and `DateTimeField` compare a time with seconds and a `min` or `max` without them, or the other way round, as `<input type="time">` does: `18:00:00` is within `max="18:00"`. Before, such a value was invalid with the message about the requested format.
