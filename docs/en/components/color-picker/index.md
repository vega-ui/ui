# ColorPicker

## Doc Profile

`advanced interactive`

## Summary

`ColorPicker` is a [compound component](../../glossary.md#compound-component) that holds one color for the color parts inside it, the counterpart of a native `<input type="color">` whose picker you compose yourself. `ColorArea`, `ColorSlider`, `ColorSwatchPicker` and `ColorSwatch` inside it change and show the same color. Its value is a lowercase `#rrggbb` or `color(display-p3 r g b)` with `colorSpace="display-p3"`, like the native input, `#rrggbbaa` with `alpha`, where the native input gives `color(srgb r g b / a)`, and `''` for no color, set by a "no color" swatch.

## Imports

```tsx
import { ColorPicker, type ColorPickerProps } from '@vega-ui/react';
```

## Exported Types

- `ColorPickerProps`

## Minimal Composition

<!-- example: color-picker/minimal-composition.tsx -->
```tsx
import {
  ColorArea,
  ColorAreaInput,
  ColorAreaThumb,
  ColorPicker,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  ColorSwatch,
  SliderThumb,
  SliderThumbInput,
} from '@vega-ui/react';

export default function MinimalComposition() {
  return (
    <ColorPicker defaultValue='#3b82f6'>
      <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: 224 }}>
        <ColorArea style={{ width: '100%' }}>
          <ColorAreaThumb />
          <ColorAreaInput axis='x' aria-label='Saturation' />
          <ColorAreaInput axis='y' aria-label='Brightness' />
        </ColorArea>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
          <ColorSwatch size='sm' />
          <ColorSlider channel='hue' style={{ flex: 1 }}>
            <ColorSliderTrack />
            <SliderThumb>
              <SliderThumbInput aria-label='Hue' />
              <ColorSliderThumb />
            </SliderThumb>
          </ColorSlider>
        </div>
      </div>
    </ColorPicker>
  );
}
```
<!-- /example -->

`ColorPicker` renders no element of its own: the `div`s around the parts are your layout. The area changes the saturation and the brightness, the slider the hue, and the swatch shows the color.

## Your Own Component

The minimal composition above shows the parts in place. In an app, compose them once in a file of your own, with your layout, and import that component everywhere. `MyColorPicker` passes its props to `ColorPicker`, adds an opacity slider when `alpha` is set, and takes the names of the inputs as props. See [Component recipes](../../recipes.md).

<!-- example: color-picker/recipe.tsx -->
```tsx
import {
  ColorArea,
  ColorAreaInput,
  ColorAreaThumb,
  ColorPicker,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  ColorSwatch,
  SliderThumb,
  SliderThumbInput,
  Text,
  type ColorPickerProps,
} from '@vega-ui/react';
import { useState, type CSSProperties } from 'react';

interface MyColorPickerProps extends ColorPickerProps {
  saturationLabel: string
  brightnessLabel: string
  hueLabel: string
  alphaLabel: string
}

export function MyColorPicker({ saturationLabel, brightnessLabel, hueLabel, alphaLabel, ...props }: MyColorPickerProps) {
  return (
    <ColorPicker {...props}>
      <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: 224 }}>
        <ColorArea style={{ width: '100%' }}>
          <ColorAreaThumb />
          <ColorAreaInput axis='x' aria-label={saturationLabel} />
          <ColorAreaInput axis='y' aria-label={brightnessLabel} />
        </ColorArea>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
          <ColorSwatch size='lg' style={{ '--color-swatch-br-ratio': 0.25 } as CSSProperties} />
          <div style={{ display: 'grid', gap: 'var(--spacing-6)', flex: 1 }}>
            <ColorSlider channel='hue'>
              <ColorSliderTrack />
              <SliderThumb>
                <SliderThumbInput aria-label={hueLabel} />
                <ColorSliderThumb />
              </SliderThumb>
            </ColorSlider>
            {props.alpha && (
              <ColorSlider channel='alpha'>
                <ColorSliderTrack />
                <SliderThumb>
                  <SliderThumbInput aria-label={alphaLabel} />
                  <ColorSliderThumb />
                </SliderThumb>
              </ColorSlider>
            )}
          </div>
        </div>
      </div>
    </ColorPicker>
  );
}

export default function Recipe() {
  const [color, setColor] = useState('#f59e0b66');

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
      <MyColorPicker
        alpha
        value={color}
        onChangeValue={setColor}
        saturationLabel='Saturation'
        brightnessLabel='Brightness'
        hueLabel='Hue'
        alphaLabel='Opacity'
      />
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>
        Highlight: <code>{color}</code>
      </Text>
    </div>
  );
}
```
<!-- /example -->

## Required Parts

- `ColorPicker`: the shared color, its format and the hue kept through gray
- At least one color part that changes the color: `ColorArea`, `ColorSlider` or `ColorSwatchPicker`

## Optional Parts

- `ColorSwatch`: shows the current color

## Composition Order

1. `ColorPicker`
2. Your layout markup
3. `ColorArea`
4. `ColorSlider` for each channel the area does not cover
5. `ColorSwatchPicker` and `ColorSwatch` in any order

## Variants

- An area with a hue slider, swatches with a hue slider, or swatches only
- Opaque colors, or translucent ones with `alpha` and a `ColorSlider channel="alpha"`
- sRGB hex values, or Display P3 `color()` values with `colorSpace="display-p3"`
- Inline on the page, or in a `Popover` behind a button of your own

## Related Docs

- [Anatomy](./anatomy.md)
- [Examples](./examples.md)
- [Patterns](./patterns.md)
- [API](./api.md)
- [Styling](./styling.md)
- [Accessibility](./accessibility.md)
- [Comparison](./comparison.md)
- [Troubleshooting](./troubleshooting.md)
- The parts: [ColorArea](../color-area/index.md), [ColorSlider](../color-slider/index.md), [ColorSwatchPicker](../color-swatch-picker/index.md), [ColorSwatch](../color-swatch/index.md)
- A typed hex color in a form field: [ColorField](../color-field/index.md)

## Edge Cases

- Any hex text, with or without `#`, short or long, upper or lower case, and any `color(srgb …)` or `color(display-p3 …)` text is read; `onChangeValue` reports it in the format of `value`. A text that is not a color is black.
- Without `alpha` every color is opaque: `defaultValue='#3b82f680'` shows and reports `#3b82f6`.
- A gray has no hue and black has no saturation. The picker keeps the last hue and saturation, so a color dragged to black on the area and back returns to the same color.
- `''` is no color: a `ColorSwatchPickerItem value=''` sets it, and `onChangeValue` reports `''`. The `ColorSwatch` is struck through, and the other parts keep showing the last color until the user changes it.
- A color picked from the screen with the browser's `EyeDropper` is an opaque sRGB hex: with `alpha` it sets the opacity to 100%, and with `colorSpace="display-p3"` it is converted to Display P3. See [Pick a color from the screen](./patterns.md#pick-a-color-from-the-screen).

## Common Mistakes

- Expecting a `<div>` or a `name` on `ColorPicker`: it renders nothing and submits nothing. Lay out the parts with your own markup, and submit the color through a hidden input of your own.
- Passing `value` or `onChangeValue` to a part inside `ColorPicker`: the part changes the color of the picker and ignores its own color props.
- Adding a `ColorSlider channel="alpha"` without `alpha` on the root: the color stays opaque.
- Leaving the inputs of the parts without a name.
