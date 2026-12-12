---
"@vega-ui/core": minor
"@vega-ui/widgets": patch
"@vega-ui/react": patch
---

- `@vega-ui/core`: a new `requestClose(part, { light })` action sends a dialog a cancelable `cancel`, like `Escape` does, and answers with a new `browser.closeRequested` input; with `light` it sends nothing where the browser light-dismisses the dialog through `closedby` itself.
- `@vega-ui/widgets` and `@vega-ui/react`: a swipe that closes a `Drawer` or a `Sheet` and a press on the backdrop of a dialog with `closedBy="any"` fire `cancel` first, like a native `<dialog>`, so `event.preventDefault()` in `onCancel` keeps it open, where they closed it anyway. A sheet kept open springs back to its snap point.
