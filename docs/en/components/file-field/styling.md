# FileField Styling

## Overview

`FileFieldTrigger` and `FileFieldClear` are styled by the [Button](../button/) classes. Inside a [TextField](../text-field/), the trigger and `FileFieldClear` without their own `size` take the size of the field from the inherited `--button-size`, `--button-padding-inline`, `--button-font-size` and `--button-line-height` that the field sets, `FileFieldValue` takes its padding and text size from `--input-padding-inline`, `--input-font-size` and `--input-line-height`, and `FileFieldClear` is transparent; outside a field they take the `md` values; the field shows the error and the disabled look of the input. A `FileFieldTarget`, like any [FileTarget](../file-target/), draws nothing: give it your own look with its `data-dragging`, `data-rejecting` and `data-disabled`.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--focus-color` | `FileFieldTrigger` | Color of the focus ring the trigger draws for its input. |
| `--color-error` | `FileFieldTrigger` | Outline of an invalid input when the trigger stands alone. |

The trigger and the clear button also read the color variables of [Button](../button/styling.md).

## Part-Level Variables

- `FileField` is a plain block; lay its parts out with the `TextField` or the `FileFieldTarget` around them. A trigger alone keeps its own width, like a native file input.
- `FileFieldTrigger` is `position: relative`, so the visually hidden input stays inside it.
- `FileFieldValue` takes the free width, cuts a long text with an ellipsis and uses `--label-tertiary` for its placeholder.

## State And Variant Interaction

- `:has(input:disabled)` on the trigger, a `<label>` around the input, gives it the disabled look.
- `:has(:focus-visible)` on the trigger draws the focus ring of the input.
- `[data-square]` on the trigger makes it square, like a square button.
- `:has(input:user-invalid)`: a trigger that is a direct child of `FileField` gets a 1px error outline, and inside a `TextField` the field shows the error. Inside a `FileFieldTarget`, style the error yourself, like `.photoTarget:has(input:user-invalid)`.
- On a `FileFieldTarget`, `[data-dragging]` marks files it accepts dragged over it, `[data-rejecting]` marks dragged files it cannot accept, and `[data-disabled]` a disabled field.
- `[data-placeholder]` on `FileFieldValue` marks the placeholder, and `[data-disabled]` dims it in a disabled field.
- `[hidden]` on `FileFieldClear` hides it while the input is empty.

## Examples

The look of the `FileFieldTarget` in the [photo example](./patterns.md#files-dropped-on-an-area): a dashed border that turns to the primary color while photos are dragged over it, and to the error color while the dragged files are not images.

<!-- example: file-field/examples.css -->
```css
.photoTarget {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-6);
  padding: var(--spacing-16);
  border: 1px dashed var(--border-color);
  border-radius: var(--radius-5);
  color: var(--label-secondary);
  text-align: center;
  transition: border-color var(--transition-state-delay) ease,
              background-color var(--transition-state-delay) ease;
}

.photoTarget:where([data-dragging]) {
  border-style: solid;
  border-color: var(--color-primary-500);
  background-color: color-mix(in oklch, var(--color-primary-500) 8%, transparent);
}

.photoTarget:where([data-rejecting]) {
  border-color: var(--color-error);
  background-color: color-mix(in oklch, var(--color-error) 8%, transparent);
}

.photoTarget:where([data-disabled]) {
  opacity: var(--disabled-opacity);
}

.photoTarget:where([data-disabled]) * {
  --disabled-opacity: 1;
}

@media (prefers-reduced-motion: reduce) {
  .photoTarget {
    transition: none;
  }
}
```
<!-- /example -->

The same target in one row for a narrow layout, and a placeholder of your own style:

<!-- example: file-field/styling-examples.css -->
```css
.compactTarget {
  flex-direction: row;
  padding: var(--spacing-8);
}

.compactTarget:where([data-dragging]) {
  border-style: solid;
}

.mutedValue:where([data-placeholder]) {
  font-style: italic;
}
```
<!-- /example -->

## Do Not Override

- Do not unhide or move `FileFieldInput`: it stays inside the trigger so the click, the focus and the message of a required field land where the user looks.
- Do not set `display: none` on the input: it leaves the Tab order and the form validation.
- Do not show `FileFieldClear` while it is `hidden`: there is nothing to clear.
- Do not remove the focus ring of the trigger: it is the only sign that the input has the focus.
