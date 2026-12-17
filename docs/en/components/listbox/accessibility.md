# Listbox Accessibility

## Labeling

- Name the list with `aria-labelledby` or `aria-label`. The component does not add a name by itself.
- Name a `ListboxGroup` the same way.

## Keyboard Behavior

<!-- AUTO-GENERATED:KEYBOARD:start -->
| Key | Action |
| --- | --- |
| <kbd>Tab</kbd> | Moves the focus to the list, which makes the option marked with `autoFocus`, the selected option, or the first enabled one active, in that order. The list is one tab stop. |
| <kbd>↓</kbd> / <kbd>↑</kbd> | Selects the next or previous enabled option and makes it active, like a native `select` with `size`, skipping disabled ones and stopping at the ends. With `multiple`, only makes it active. The focus stays on the list. |
| <kbd>Home</kbd> / <kbd>End</kbd> | Selects the first or last enabled option and makes it active. With `multiple`, only makes it active. |
| <kbd>Page Down</kbd> / <kbd>Page Up</kbd> | Moves the active option down or up by the options that fit in the visible height of the list less one, like a native `select` with `size` (10 when the list has no layout), stopping at the last or first enabled one, and selects it. With `multiple`, only moves it. |
| <kbd>p</kbd> | Typeahead: a printable character selects the next option whose label starts with the typed text and makes it active, or with `multiple` only makes it active; characters typed quickly add up. Turned off with `typeahead={false}`. |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Selects the active option, such as the first one, which becomes active when the focus enters a list with nothing selected. With `multiple`, toggles it and keeps the other selected options. |
| <kbd>Shift</kbd> + <kbd>↓</kbd> / <kbd>Shift</kbd> + <kbd>↑</kbd> | With `multiple`: moves the active option and toggles it. |
| <kbd>Shift</kbd> + <kbd>Space</kbd> | With `multiple`: selects every option from the anchor, the last option selected with Space or a click if it is still selected, or else the active one, to the active one. |
| <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Home</kbd> / <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>End</kbd> | With `multiple`: selects every option from the anchor, the last option selected with Space or a click if it is still selected, or else the active one, to the first or last one and makes it active. |
| <kbd>Ctrl</kbd> + <kbd>a</kbd> | With `multiple`: selects every enabled option, or clears the selection when all of them are selected. `Meta+A` on macOS. |
<!-- AUTO-GENERATED:KEYBOARD:end -->

## Focus Behavior

- The list is one tab stop. On focus the selected option becomes active, or the first available one; the focus alone selects nothing.
- The focus stays on the list, and options do not take it.

## Screen Reader Semantics

- The list renders `role='listbox'` and `aria-activedescendant`, and `aria-multiselectable` with `multiple`.
- Options render `role='option'` with `aria-selected`, and `aria-disabled` when unavailable.
- Groups render `role='group'`, and `aria-disabled` with `disabled`.

## Form Semantics

- `ListboxHiddenSelect` submits the selection under `name` and takes `required`. It is hidden from screen readers and out of the tab order; when an invalid form focuses it, the focus moves to the list.
- A choice of the user fires `input` and `change` on the hidden select, like on a native `select`, so React `onChange` on the form fires. A change through `value`, `useListboxContext().changeValue` or a form reset fires nothing, like a property set by a script.
- A form reset restores the `defaultValue` of an uncontrolled list, like a native `select`. A controlled list keeps its `value`: restore your state in `onReset` on the form.
- With an `autoComplete`, browser autofill can fill the hidden select: it holds an option with the label and the `disabled` of every option, the list takes the filled values of enabled options and calls `onChangeValue`. Checked in Chromium; Firefox and Safari are not verified.

## Accessibility Risks

- leaving the list or a group without a name
- putting interactive controls inside an option
- relying on `aria-activedescendant` without testing in the screen readers you support
