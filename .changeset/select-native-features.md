---
"@vega-ui/react": minor
---

`Select` and `Listbox` follow more of the native `<select>`.

- `ListboxGroup` takes `disabled`, like `<optgroup disabled>`: every option inside it is disabled, so a click, the arrow keys, typeahead, `Ctrl+A` and the completion of a `Combobox` skip it, in `Listbox`, `Select` and `Combobox`. The group renders `aria-disabled`. `useListboxContext().disabled` still reports the list.
