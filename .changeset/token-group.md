---
'@vega-ui/react': minor
'@vega-ui/widgets': minor
'@vega-ui/core': minor
---

New `TokenGroup`: a set of values shown as tokens, like the people or labels chosen next to a field, following the WAI-ARIA grid pattern with one row.

- `TokenGroup` is the `<div role="grid">`. `size` is `sm`, `md` or `lg`, a step below the controls of the same size. `selection` is `none` (default), `single` or `multiple`; with it the tokens are selectable through `value`, `defaultValue` and `onChangeValue`, and `multiple` makes `value` an array and the grid `aria-multiselectable`. `disabled` disables every token.
- `TokenList` is the `<ul role="row">` that holds the tokens and wraps them onto new lines.
- `Token` is the `<li role="gridcell">` with a unique `value`, with `aria-selected` and `data-selected` when the group is selectable. `disabled` keeps it from being selected or removed, and the arrow keys skip it.
- `TokenRemove` is the button that removes its token: it takes your `aria-label` and glyph and is disabled with its token. Only the button of the token holding the Tab stop is in the tab order, right after its token. Remove the value in its `onClick`.
- Tab enters the group on the selected token, or the first one, then moves to its `TokenRemove`, and the next Tab leaves the group. The arrow keys move between the tokens, Home and End jump to the first and last, Space or Enter selects, Shift with an arrow extends a multiple selection and Control+A selects every enabled token. Delete or Backspace presses the `TokenRemove` of the focused token; once the token holding the focus is gone, the focus moves to the next token, the previous one after the last, or the element before the group when none is left.
- `@vega-ui/widgets/token-group` is the framework-free widget behind it.

`@vega-ui/core` adds the `focus.lost` input, sent to a widget that listens to it when the element holding the focus is removed and the focus fell to the page, with the key of the item it was in; browsers report that removal differently, and only Chromium fires `focusout`. The new `act.focusBefore(part)` focuses the last tabbable element before a part in the document.
