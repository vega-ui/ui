---
"@vega-ui/react": minor
"@vega-ui/widgets": minor
---

`Listbox` with `ListboxHiddenSelect` restores its `defaultValue` on a form reset, like a native `select` and `Select`: an uncontrolled list returns to `defaultValue`, or to no selection without it, and the hidden select shows it again. A controlled list keeps its `value`. Behaviour change: before, the list kept the current selection on a reset.

`@vega-ui/widgets`: the listbox widget answers `browser.reset` like the select widget, setting an uncontrolled value to `defaultValue` or the empty value of its mode. `emptyOf(state)` from `@vega-ui/widgets/listbox` gives that empty value: `null` in `single` mode, `[]` otherwise.
