# DateTimeField Accessibility

The field follows the WAI-ARIA [Date Picker Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/) pattern: a text input for typing, a trigger button, and a dialog with the calendar and the time wheels for picking, like the picker of a native `<input type="datetime-local">`.

## Labeling

- Name the input with a visible `Label` (`htmlFor`), or with `aria-label` / `aria-labelledby` on `DateTimeFieldInput`.
- Name an icon-only `DateTimeFieldTrigger` with `aria-label`, for example "Choose date"; a trigger with text is named by its text. The field never adds a label of its own.
- Set `role="dialog"` on `PopoverContent` and name it with `aria-label` or `aria-labelledby`, so the calendar and its time button are one dialog. Name the time button with `aria-labelledby` from the visible "Time" label and the button itself, so it reads as "Time 18:30"; name the nested dialog, the `WheelPicker` and each column, for example "Hours" and "Minutes".

## Keyboard Behavior

<!-- AUTO-GENERATED:KEYBOARD:start -->
| Key | Action |
| --- | --- |
| <kbd>↑</kbd> / <kbd>↓</kbd> | Moves the segment under the caret to its next value on `step` (seconds, 60 by default and 1 with seconds in the format, counted from `min`) and wraps around its range without changing the others: the minutes by `step / 60`, the hours by `step / 3600` and the seconds by `step`, each when that divides the next unit; a segment the step passes only in whole larger units stays put, and any other step moves by one. In the date part the arrows do not change the value. By default the hours and the minutes move by one, and the seconds stay, or move by one with seconds in the format. |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | On the trigger button: opens the calendar popup and moves the focus into the day grid: to the selected day, otherwise today, otherwise the first available day. On the time button under the calendar: opens the time wheels in a nested popover. |
| <kbd>Tab</kbd> / <kbd>Shift</kbd> + <kbd>Tab</kbd> | In the popup: moves the focus between the header buttons, the day grid and the time button. The popup is not modal: Tab from its last element leaves it, and it stays open until Escape, an outside click or the trigger. |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | On a day in the popup: writes the day into the input and keeps the time, and the popup stays open with the focus on the day for the time wheels, like a native `datetime-local` picker. The other calendar keys work as in Calendar. |
| <kbd>Escape</kbd> | Closes the popup and returns the focus to the trigger button. In the time wheels: closes only them and returns the focus to the time button. |
<!-- AUTO-GENERATED:KEYBOARD:end -->

- Typing works without opening the calendar. Inside the calendar, navigation only moves the focus; the value changes only when a day is picked.
- Typing is validated in the field's calendar system: a single digit that cannot start a two-digit segment is zero-padded, complete segments are clamped (the day to the month length), and a complete value outside `min` / `max` stays as typed and makes the input invalid.

## Focus Behavior

- The trigger has `aria-haspopup="dialog"`; it opens the popup through the native `popovertarget`, which exposes `aria-expanded` and the controlled popup.
- On open, the focus moves into the day grid: to the selected day, otherwise today (clamped to `min` and `max`), otherwise the first available day. The popup opens on the month of that date.
- Picking a day (click, <kbd>Enter</kbd> or <kbd>Space</kbd>) writes it into the input with the time (midnight without one) and keeps the popup open with the focus on the day, like a native `datetime-local` picker; <kbd>Tab</kbd> moves on to the time button, which opens the wheels in a nested popover. <kbd>Escape</kbd> there closes only the wheels and returns the focus to the time button.
- <kbd>Escape</kbd> and an outside click close the popup without a change; the browser returns the focus to the trigger. In Safari a mouse click does not focus a button, so after a mouse-opened popup closes the focus returns to the page body; keyboard activation returns it to the trigger.
- Deviation from the APG modal dialog: the popup is a non-modal `popover="auto"`. <kbd>Tab</kbd> can leave it, and it stays open until <kbd>Escape</kbd>, an outside click, the trigger or another popover closes it. This keeps the page usable, like the native date pickers of the browsers.
- To close a popup with the calendar alone after a pick, control `open` on the `Popover` and set it to `false` in `onChangeValue` of `DateTimeFieldCalendar`.

## Screen Reader Semantics

- The input should communicate the expected format in its label, hint, or error copy, not only in the placeholder.
- The day grid is named by `CalendarHeading`, which announces the shown month politely when it changes.
- With `readOnly` on the root, the input is `readonly` and the day grid has `aria-readonly="true"`: the calendar opens to show the date, navigation works, and picking does not change the value.
- The field never sets `aria-invalid`. The error look follows `:user-invalid` and `[data-user-edited]:invalid`, so an incomplete, out-of-range or unavailable value is marked once the user edits the field and leaves it, or tries to submit; for an error only your app knows, set `aria-invalid` on `DateTimeFieldInput` together with your error message.

## Form Semantics

- `DateTimeFieldInput` submits the shown text under its `name`, like a native text input; the `YYYY-MM-DDTHH:mm[:ss]` value comes from `onChangeValue`.
- `disabled` and `readOnly` on the root work like the native attributes: a disabled field (also inside a disabled `<fieldset>`) is not submitted, a read-only one is.
- The input reports native validity through `setCustomValidity` with the message of the browser: a date without a complete time, a value before `min` or after `max`, and a day from `disabledDates` are invalid, so `:invalid`, `reportValidity()`, and the browser's submit check work. `required` on `DateTimeFieldInput` works natively. The field owns `setCustomValidity` of the input; show your own message from `onInvalid`.
- A form reset restores `defaultValue` unless the field is controlled.

## Accessibility Risks

- Hiding the expected date format only inside placeholder text.
- Leaving the trigger or the dialog without a name.
- Opening the calendar inside another overlay without testing focus and dismissal together.
