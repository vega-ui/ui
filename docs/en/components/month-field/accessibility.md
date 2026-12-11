# MonthField Accessibility

The field follows the WAI-ARIA [Date Picker Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/) pattern with months instead of days: a text input for typing, a trigger button, and a calendar dialog with a grid of months.

## Labeling

- Name the input with a visible `Label` (`htmlFor`), or with `aria-label` / `aria-labelledby` on `MonthFieldInput`.
- Name an icon-only `MonthFieldTrigger` with `aria-label`, for example "Choose month"; a trigger with text is named by its text. The field never adds a label of its own.
- Name the dialog with `aria-label` or `aria-labelledby` on `MonthFieldCalendar`. It is `role="dialog"` by default; do not also set `role` on `PopoverContent`.
- Name the icon-only previous and next buttons by what they do here, for example "Previous year" and "Next year".

## Keyboard Behavior

<!-- AUTO-GENERATED:KEYBOARD:start -->
| Key | Action |
| --- | --- |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | On the trigger button: opens the calendar popup and moves the focus into the month grid: to the selected month, otherwise the month of today, otherwise the first available month. |
| <kbd>Tab</kbd> / <kbd>Shift</kbd> + <kbd>Tab</kbd> | In the popup: moves the focus between the header buttons and the month grid. The popup is not modal: Tab from its last element leaves it, and it stays open until Escape, an outside click or a pick. |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | On a month in the popup: writes the month into the input, closes the popup and returns the focus to the trigger button. The arrow keys, Home, End, Page Up and Page Down move the focus as in MonthPicker. |
| <kbd>Escape</kbd> | On the months: closes the popup without changing the month and returns the focus to the trigger button. On the years: goes back to the months. |
<!-- AUTO-GENERATED:KEYBOARD:end -->

## Focus Behavior

- The trigger has `aria-haspopup="dialog"`; it opens the popup through the native `popovertarget`, which exposes `aria-expanded` and the controlled popup.
- On open, the focus moves into the month grid: to the selected month, otherwise the month of today (clamped to `min` and `max`), otherwise the first available month.
- Picking a month writes it into the input, closes the popup and returns the focus to the trigger.
- The year button in the heading opens the years grid; picking a year, or <kbd>Escape</kbd>, goes back to the months and focuses the month of that year.
- <kbd>Escape</kbd> on the months and an outside click close the popup without a change. As with `DateField`, the popup is a non-modal `popover="auto"`: <kbd>Tab</kbd> can leave it.

## Screen Reader Semantics

- The input should communicate the expected format in its label or hint, not only in the placeholder.
- The month grid is a grid of `gridcell`s named by the month names of `locale`; the selected month has `aria-selected="true"` and months outside `min` and `max` have `aria-disabled="true"`.
- With `readOnly` on the root, the input is `readonly`: the calendar opens to show the month, navigation works, and picking does not change the value.
- The field never sets `aria-invalid`. The error look follows `:user-invalid` and `[data-user-edited]:invalid`; for an error only your app knows, set `aria-invalid` on `MonthFieldInput` together with your message.

## Form Semantics

- `MonthFieldInput` submits the shown text under its `name`, like a native text input; the ISO first day comes from `onChangeValue`.
- `disabled` and `readOnly` on the root work like the native attributes: a disabled field (also inside a disabled `<fieldset>`) is not submitted, a read-only one is.
- The input reports native validity through `setCustomValidity`: an incomplete month and a month before `min` or after `max` are invalid, so `:invalid`, `reportValidity()` and the browser's submit check work. `required` on `MonthFieldInput` works natively. The field owns `setCustomValidity` of the input; show your own message from `onInvalid`.
- The message is the one the browser gives a native month input. Browsers without a native month input, Firefox and Safari, have no out-of-range message for it, so they show their generic format-mismatch message instead.
- A form reset restores `defaultValue` unless the field is controlled.

## Accessibility Risks

- Hiding the expected format only inside placeholder text.
- Leaving the trigger, the dialog or the year buttons without a name.
- Relying on the browser message for an out-of-range month: in Firefox and Safari it does not mention the range, so show your own from `onInvalid`.
