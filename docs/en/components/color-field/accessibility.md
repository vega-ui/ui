# ColorField Accessibility

The field follows the shape of the WAI-ARIA [Date Picker Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/) example with colors instead of days: a text input for typing, a trigger button, and a non-modal dialog of color controls. The input is the source of truth that screen reader users read and edit; the popover is an optional visual way to pick.

## Labeling

- Name the input with a visible `Label` (`htmlFor`), or with `aria-label` / `aria-labelledby` on `ColorFieldInput`.
- Name an icon-only `ColorFieldTrigger` with `aria-label`, for example "Choose brand color"; a trigger with text is named by its text. The `ColorSwatch` inside it is decorative. The field never adds a label of its own.
- Name the dialog with `aria-label` or `aria-labelledby` on `PopoverContent`, with `role='dialog'` on the `Popover`.
- Name every control in the dialog: the `ColorAreaInput`s, the `SliderThumbInput` of each `ColorSlider`, the `ColorSwatchPicker` and each of its items.

## Keyboard Behavior

<!-- AUTO-GENERATED:KEYBOARD:start -->
| Key | Action |
| --- | --- |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | On the trigger button: opens the picker popup. The focus stays on the trigger. |
| <kbd>Tab</kbd> / <kbd>Shift</kbd> + <kbd>Tab</kbd> | From the trigger of an open popup: moves the focus into the popup, to its first part, and back. The popup is not modal: Tab from its last element leaves it, and it stays open until Escape or an outside click. |
| <kbd>→</kbd> / <kbd>←</kbd> / <kbd>↑</kbd> / <kbd>↓</kbd> | On a part in the popup: changes the color as in ColorArea and ColorSlider, and the input shows the new hex at once. |
| <kbd>Escape</kbd> | In the popup: closes it and returns the focus to the trigger button. The color picked so far stays. |
<!-- AUTO-GENERATED:KEYBOARD:end -->

## Focus Behavior

- The trigger has `aria-haspopup="dialog"`; it opens the popup through the native `popovertarget`, which exposes `aria-expanded` and the controlled popup.
- The focus stays on the trigger when the popup opens. The popup follows the trigger in the tab order, so <kbd>Tab</kbd> moves into it, to its first control.
- A pick does not close the popup: users drag and adjust until the color is right. <kbd>Escape</kbd> closes it and returns the focus to the trigger; an outside click closes it too.
- The popup is a non-modal `popover="auto"`: <kbd>Tab</kbd> from its last control leaves it.

## Screen Reader Semantics

- The input is a `textbox` whose value is the hex, like `#3b82f6`. Say the expected format in the label or a hint, not only in the placeholder.
- The controls in the dialog are native `slider`s and `radio`s; their names say which channel or preset they set.
- With `readOnly` on the root, the input is `readonly`: the popup opens to show the color, and a pick does not change it.
- The field never sets `aria-invalid`. The error look follows `:user-invalid` and `[data-user-edited]:invalid`; for an error only your app knows, set `aria-invalid` on `ColorFieldInput` together with your message.

## Form Semantics

- `ColorFieldInput` submits the shown text under its `name`, like a native text input; once the text is a whole color, it is the lowercase hex.
- `disabled` and `readOnly` on the root work like the native attributes: a disabled field (also inside a disabled `<fieldset>`) is not submitted, a read-only one is.
- The input reports native validity through `setCustomValidity`: a text that is not a whole color, like `#3b8` or a short `#f80` before the focus leaves, is invalid with the message the browser gives a format mismatch, so `:invalid`, `reportValidity()` and the browser's submit check work. `required` on `ColorFieldInput` works natively. The field owns `setCustomValidity` of the input; show your own message from `onInvalid`.
- A form reset restores `defaultValue` unless the field is controlled.

## Accessibility Risks

- Showing the expected format only inside placeholder text.
- Leaving the trigger, the dialog or the controls in it without a name.
- Relying on the browser message for an incomplete color: "match the requested format" does not say what the format is, so show your own from `onInvalid`.
- Offering the popover as the only way to set a color: keep the input editable so keyboard and screen reader users can type the hex.
