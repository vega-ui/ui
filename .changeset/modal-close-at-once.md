---
'@vega-ui/react': patch
'@vega-ui/widgets': patch
---

`Dialog`, `Drawer` and `Sheet` close at once: the page stops being inert and focus returns as soon as the close starts, while the exit animation still plays above the page without taking clicks or focus. `close` fires and `returnValue` is set at the start of the exit, not after it. The `<dialog>` gets `popover="manual"` so it stays in the top layer for the exit, and opening it again during the exit shows it as a modal again.
