---
"@vega-ui/core": minor
"@vega-ui/react": patch
---

- `@vega-ui/core`: new `text.commit` input from the native `change` of a field inside a root, with its `value`, `part` and `key`, for a value the user or another widget committed. A widget never gets the `change` it dispatched itself with `act.commitText` or `act.commit`.
- `@vega-ui/react`: the widget adapter listens to the native `change` of a widget that declares `text.commit`, since React reports only `input` as `onChange`.
