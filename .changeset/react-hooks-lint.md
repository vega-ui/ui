---
"@vega-ui/hooks": minor
"@vega-ui/react": patch
---

New `useEventCallback` in `@vega-ui/hooks` returns a function with a stable identity that always calls the latest handler passed to it. It is meant for event handlers and throws in development when called during the first render.

- `Calendar` calls the latest `onChangeValue` after it changes between renders, instead of the one from its first render.
- `NumberField` steps down within the current `max` after `max` changes.
- `Collapsible` calls `onChangeHidden` only when `hidden` changes, not on every render of a parent that passes an inline callback.
