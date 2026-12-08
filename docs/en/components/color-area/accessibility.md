# ColorArea Accessibility

WAI-ARIA has no pattern for a two-dimensional slider, so the area is two [sliders](https://www.w3.org/WAI/ARIA/apg/patterns/slider/), one per axis: two native `<input type="range">` elements, visually hidden over a pointer surface. Screen readers and voice control get two ordinary sliders, and the keys of both axes work on either one.

## Labeling

- Name each `ColorAreaInput` with `aria-label` or `aria-labelledby`, for example "Saturation" and "Brightness". The inputs are hidden, so their names are all a screen reader gets; the area never adds them.
- To say which color the area edits, give the root or a wrapper `role='group'` and a name, for example "Highlight color", as in [Your Own Component](./index.md#your-own-component).
- `ColorAreaThumb` is `aria-hidden`: it only draws the point.

## Keyboard Behavior

<!-- AUTO-GENERATED:KEYBOARD:start -->
| Key | Action |
| --- | --- |
| <kbd>→</kbd> / <kbd>←</kbd> | On either input: increases or decreases the saturation by one, moving the thumb across. In a right-to-left area, ← increases it instead of →. |
| <kbd>↑</kbd> / <kbd>↓</kbd> | On either input: increases or decreases the brightness by one, moving the thumb up or down. |
| <kbd>Page Up</kbd> / <kbd>Page Down</kbd> | Increases or decreases the value of the focused input by ten: the saturation or the brightness. |
| <kbd>Home</kbd> / <kbd>End</kbd> | Moves the value of the focused input to `0` or `100`: the saturation to the start or the end of the row, the brightness to the bottom or the top. |
| <kbd>Tab</kbd> / <kbd>Shift</kbd> + <kbd>Tab</kbd> | Moves the focus between the two inputs in their order, then out of the area. |
<!-- AUTO-GENERATED:KEYBOARD:end -->

## Focus Behavior

- The area has two tab stops, the saturation input and then the brightness input.
- A press on the area focuses the saturation input, so the arrow keys continue from the pressed point. The area prevents the default of `mousedown`, so a press does not select text around it.
- `ColorAreaThumb` shows the focus ring while either input has `:focus-visible`; it is the only visible focus indicator of the area.

## Screen Reader Semantics

- Each input is a `slider` with its value as a percent from `0` to `100`, with `aria-orientation` `horizontal` for the saturation and `vertical` for the brightness.
- A screen reader reads the value as a number; the name should say what it measures, like "Saturation". To read the color itself, show it next to the area, for example in a `ColorSwatch` with text or a `ColorField`.
- With `disabled`, both inputs are disabled and leave the tab order.

## Form Semantics

- The inputs submit their percent under a `name` you give them, like any range input; they have no name by default and are not submitted.
- To submit the color, keep it from `onChangeValue` of the area or of its `ColorPicker` and render a hidden input of your own, as in [Form/Integration](./examples.md#formintegration).
- A form reset does not restore the color, unlike a `Slider`: restore it yourself in `onReset` of the form, as the same example does.

## Accessibility Risks

- Inputs without names: the area is then two unnamed sliders.
- An area without `ColorAreaThumb`: keyboard users see no focus.
- An area as the only way to set a color: add a `ColorField` for users who need an exact value. The inputs of the area are native ranges, accurate to one step from the keyboard; for typed numbers, see [Opacity In Percent](../color-field/patterns.md#opacity-in-percent).
