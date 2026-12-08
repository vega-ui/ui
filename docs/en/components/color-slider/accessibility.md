# ColorSlider Accessibility

The slider follows the WAI-ARIA [Slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) pattern through a native `<input type="range">`: the browser exposes `role="slider"`, the value, the range and the orientation, and the keyboard comes from [`Slider`](../slider/accessibility.md).

## Labeling

- Name every `SliderThumbInput` with a visible `Label` (`htmlFor`) or with `aria-label` / `aria-labelledby`, by the channel and what it colors: "Hue", "Overlay opacity", "Red". The slider never adds a name of its own.
- Several sliders of one color read better inside a `Fieldset` with a `FieldsetLegend` naming the color, like "Brand color".

## Keyboard Behavior

<!-- AUTO-GENERATED:KEYBOARD:start -->
| Key | Action |
| --- | --- |
| <kbd>→</kbd> / <kbd>↑</kbd> | Increases the channel by one unit: a degree of hue, a percent of saturation, brightness or alpha, one of 255 of red, green or blue. In a horizontal RTL slider, ← increases it instead of →. |
| <kbd>←</kbd> / <kbd>↓</kbd> | Decreases the channel by one unit. In a horizontal RTL slider, → decreases it instead of ←. |
| <kbd>Page Up</kbd> / <kbd>Page Down</kbd> | Increases or decreases the channel by a tenth of its range: 36° of hue, 10 % of saturation, brightness or alpha. |
| <kbd>Home</kbd> / <kbd>End</kbd> | Moves the channel to its minimum or maximum. The hue ends at 360°, the same red as 0°. |
| <kbd>Tab</kbd> / <kbd>Shift</kbd> + <kbd>Tab</kbd> | Moves the focus between the sliders. Each slider is one tab stop. |
<!-- AUTO-GENERATED:KEYBOARD:end -->

## Focus Behavior

- The `SliderThumbInput` is the only tab stop of the slider; `ColorSliderThumb` shows its focus ring on `:focus-visible`.
- A press on the track moves the thumb there and focuses the input, like a native range input.

## Screen Reader Semantics

- The input reports the channel as a number in its units: `217` for a hue, `50` for an opacity. Set `aria-valuetext` when a unit helps, like `50%` or `217 degrees`.
- The color itself has no text alternative: the gradient and the thumb are visual. When the color matters, show it as text next to the slider, like the hex in a `ColorSwatch` row, or describe it in `aria-describedby`.
- `ColorSliderThumb` is `aria-hidden`; the track has no role.
- `disabled` on the root disables the native input: it leaves the tab order and is announced as unavailable.

## Form Semantics

- `name` on the root, or on `SliderThumbInput`, submits the channel number, not the color. Submit the color through a hidden input of your own.
- A disabled slider, also inside a disabled `<fieldset>`, is not submitted.
- The slider follows its color, so a form reset does not move it; restore the color in `onReset`.

## Accessibility Risks

- A slider named only by a color swatch or a gradient: name the input by its channel.
- A color shown only as a swatch: people who cannot tell the colors apart need the value as text too.
- Contrast that depends on the picked color, like white text on a light accent: check the contrast of what the color is used for, not of the slider.
