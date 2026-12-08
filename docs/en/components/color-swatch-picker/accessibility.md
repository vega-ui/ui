# ColorSwatchPicker Accessibility

The picker follows the WAI-ARIA [Radio Group](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) pattern with native radio buttons, so the browser supplies the roles, the checked state and the keyboard. With `multiple` it is a group of native checkboxes, as in the [Checkbox](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/) pattern.

## Labeling

- Name the group with `aria-label` or `aria-labelledby` on `ColorSwatchPicker`, for example a visible `Label` with an `id`. The picker never adds a name of its own.
- Name every `ColorSwatchPickerItem` with an `aria-label` that says the color in words: "Blue", "Graphite", "Yellow highlight". A swatch has no text, so without it the radio button is announced without a name.
- When a color stands for something, put that in the name: a label color is "Bug", a taken calendar color is "Red, used by Work".
- Name a "no color" swatch, `value=''`, with what it means: "No color", "No highlight" or "Default". The strike-through is only visual.
- Link a hint or an error with `aria-describedby` on the root.

## Keyboard Behavior

<!-- AUTO-GENERATED:KEYBOARD:start -->
| Key | Action |
| --- | --- |
| <kbd>↓</kbd> / <kbd>→</kbd> | Moves the focus to the next enabled swatch and picks it. This is native radio behaviour: Chromium and Firefox wrap from the last swatch to the first and, in RTL, move to the previous swatch on →; Safari does neither. |
| <kbd>↑</kbd> / <kbd>←</kbd> | Moves the focus to the previous enabled swatch and picks it. Chromium and Firefox wrap from the first swatch to the last and, in RTL, move to the next swatch on ←; Safari does neither. |
| <kbd>Tab</kbd> | Moves the focus into the group onto the picked swatch, or onto the first swatch when none is picked, and out of the group on the next press: the whole group is one tab stop. With `multiple` every swatch is a tab stop of its own. |
| <kbd>Space</kbd> | Picks the focused swatch if it is not picked yet. With `multiple` it checks or unchecks the focused swatch. |
<!-- AUTO-GENERATED:KEYBOARD:end -->

## Focus Behavior

- The focus is on the native input of a swatch; the focus ring is drawn outside the checked ring, so both stay visible.
- The browser groups the radio buttons by `name`: the arrows and the single tab stop work only when the picker has a `name`. Without one, every swatch is a separate tab stop and the arrows do not move between them in every browser.
- Disabled swatches are skipped by the arrows and by <kbd>Tab</kbd>.
- With `multiple` the arrows do nothing; <kbd>Tab</kbd> moves from swatch to swatch.

## Screen Reader Semantics

- The root is `role="radiogroup"`, or `role="group"` with `multiple`, named by its `aria-label` or `aria-labelledby`.
- Every swatch is a native radio button or checkbox: its name is the `aria-label`, its state is checked or not, and the position in the group ("3 of 10") comes from the browser.
- The color itself is not announced; the name carries it. Two swatches with the same name, or a name like "#007aff", leave screen reader users guessing.
- The picker never sets `aria-invalid`. Set it on the swatches together with your message, or rely on `:user-invalid` after a failed submit.

## Form Semantics

- The swatches submit the `value` of every checked swatch under `name`, like native radio buttons and checkboxes; `FormData.getAll(name)` returns every checked color with `multiple`.
- The submitted value is the swatch `value` as written, not the color of an enclosing `ColorPicker`.
- `required` works natively for a single-color picker: the form does not submit until a swatch is picked, the swatches fire `invalid` and match `:invalid`, and `:user-invalid` after a failed submit. With `multiple` the type does not take `required`, since native checkboxes have no group requirement: check "at least one color" in the submit handler and show the message with `HelperText invalid`.
- `disabled` on the root, and a disabled `<fieldset>` around it, keep the swatches out of the submission, like native inputs.
- A form reset restores `defaultValue` in an uncontrolled picker; a controlled picker resets in your `onReset` handler.

## Accessibility Risks

- Swatches without `aria-label`, or with hex codes as names.
- A group without a name, or with a visual heading that is not linked through `aria-labelledby`.
- A single-color picker without `name`, which breaks the native keyboard of the group.
- Colors that differ only slightly, so users with low vision or color blindness cannot tell them apart; pair meaningful colors with text elsewhere.
- Relying on the red ring as the only error sign: the ring shows only on a checked swatch, so a missing pick has no ring at all. Show a message.
