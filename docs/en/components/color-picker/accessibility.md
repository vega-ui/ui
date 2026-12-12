# ColorPicker Accessibility

`ColorPicker` itself has no role and no element: its accessibility is the accessibility of its parts. The area and the sliders are native range inputs, and the swatch picker is a native radio group.

## Labeling

- Name every input of the parts with `aria-label` or a `Label`: the two `ColorAreaInput`s, for example "Saturation" and "Brightness"; the hue `SliderThumbInput`, "Hue"; an alpha slider, "Opacity".
- Name the `ColorSwatchPicker` group with `aria-label` or `aria-labelledby`, and each `ColorSwatchPickerItem` with the name of its color.
- Name an icon-only button of your own next to the parts, such as one that picks a color from the screen, with `aria-label`. The picker never adds a label of its own.
- When the parts sit in a `Popover`, set `role='dialog'` on `PopoverContent` and name it with `aria-label` or `aria-labelledby`. A group of parts inline on the page can be wrapped in a `role='group'` element named after the color, for example "Label color".

## Keyboard Behavior

`ColorPicker` adds no keys of its own. Every part keeps the keys of its native input:

- `ColorArea` and `ColorSlider`: the arrow keys, Page Up and Page Down, Home and End, as on a native range input; see [ColorArea](../color-area/accessibility.md) and [ColorSlider](../color-slider/accessibility.md).
- `ColorSwatchPicker`: Tab into the group and the arrows between the swatches, as a native radio group; see [ColorSwatchPicker](../color-swatch-picker/accessibility.md).

## Focus Behavior

- Each input of the parts is one tab stop, in the order of your markup; the area has two, one per axis.
- A press or a drag on the area or a slider moves the color and focuses the input it changes.

## Screen Reader Semantics

- The range inputs announce the channel value in its units: the hue in degrees, the saturation, brightness and alpha in percent, red, green and blue from `0` to `255`.
- `ColorSwatch` is decorative and announces nothing. When the swatch is the only place that shows the color, describe the color in text as well, for example the hex value next to it.
- A `ColorSwatchPickerItem value=''` is a radio button like the others: name it, for example "No color", since the struck-through swatch is only visual.

## Form Semantics

- `ColorPicker` submits nothing. Keep the color from `onChangeValue` and submit it through `<input type='hidden' name='…' value={color} />` of your own.
- A `ColorSlider` with `name` submits its channel value, and a `ColorSwatchPicker` with `name` submits the checked swatch: they are channel and preset values, not the color.
- A reset of the form that holds a `ColorArea`, `ColorSlider` or `ColorSwatchPicker` of the picker returns an uncontrolled `ColorPicker` to `defaultValue`, like a native color input. A controlled one keeps `value`; set the color you want in `onReset` of the form.

## Accessibility Risks

- Leaving the range inputs or the swatch picker without a name.
- Showing the color only through the swatch, with no text value nearby.
- Relying on a pick from the screen as the only way to pick a color: Firefox and Safari have no `EyeDropper`.
