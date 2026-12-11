---
"@vega-ui/react": minor
"@vega-ui/widgets": minor
"@vega-ui/core": minor
---

`Select` and `Listbox` follow more of the native `<select>`.

- `ListboxGroup` takes `disabled`, like `<optgroup disabled>`: every option inside it is disabled, so a click, the arrow keys, typeahead, `Ctrl+A` and the completion of a `Combobox` skip it, in `Listbox`, `Select` and `Combobox`. The group renders `aria-disabled`. `useListboxContext().disabled` still reports the list.
- A choice of the user fires native `input` and then `change` on the hidden select, after `onChangeValue`, with the new value already selected in it, so React `onChange` on a `<form>` or on the root and form libraries that listen to `change` hear `Select` and `Listbox` like a native `select`. Behaviour change: `<form onChange>` now fires when the user picks an option of a `Select` with `SelectHiddenSelect`. A parent that keeps its `value` still gets the events and the hidden select returns to its value, like a controlled native `select`. A change through `value`, `useSelectContext().changeValue`, `useListboxContext().changeValue` or a form reset fires nothing, like a property set by a script. A standalone single `Listbox` fires them on every keyboard move, like a `select` with `size`.
- New part `ListboxHiddenSelect`: a visually hidden native `<select>` with the selection of a `Listbox`, `multiple` with the list, so a form submits every selected value under `name` and checks `required`. When an invalid form focuses it, the focus moves to the list. The list keeps its selection on a form reset, and the hidden select keeps showing it. `SelectHiddenSelect` is the same part.

`@vega-ui/widgets`: the select and listbox widgets have a `hidden` part (`HIDDEN` from `@vega-ui/widgets/listbox`); after a user input changes `value` they emit `act.selectValues(HIDDEN, values)`, never on `lifecycle.*`, `browser.reset` or `change()`; `focus.enter` or `focus.move` on the hidden part focuses the combobox of a select and the root of a listbox. `FOCUS_COMBOBOX` is removed. The listbox widget answers `browser.reset` with `act.restoreValues(HIDDEN, values)`, which puts its selection back into the hidden select the reset cleared, and keeps its value.

`@vega-ui/core`: `act.selectValues(part, values)` selects exactly the options with these values in a `<select>` part and dispatches `input` (`bubbles`, `composed`) and `change` (`bubbles`), which the widget does not hear back; `act.restoreValues(part, values)` selects them without events. Both are dropped when the part is not rendered. `text.change` from a `<select>` carries `values`, the values of its selected options.
