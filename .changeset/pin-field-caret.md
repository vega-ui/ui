---
'@vega-ui/react': patch
---

`PinField` blinks only the slot that shows the caret, so an unfocused field no longer wakes the page: 0 main-thread frames at rest instead of 6 a second. The caret now starts each blink visible when it moves to the next slot, like a native caret.
