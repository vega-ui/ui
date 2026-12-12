# ColorArea

## Doc Profile

`advanced interactive`

## Summary

`ColorArea` is a [compound component](../../glossary.md#compound-component) for the saturation and the brightness of a color in a square of its hue: saturation grows across, brightness grows upwards. A press or a drag moves the color to the point, and two visually hidden native range inputs, one per axis, take the focus and the keys. Inside a [`ColorPicker`](../color-picker/index.md) it changes the color of the picker; on its own it holds a color like a native `<input type="color">`, a lowercase `#rrggbb`.

## Imports

```tsx
import {
  ColorArea,
  ColorAreaThumb,
  ColorAreaInput,
  type ColorAreaProps,
} from '@vega-ui/react';
```

## Exported Types

- `ColorAreaProps`
- `ColorAreaThumbProps`
- `ColorAreaInputProps`

## Minimal Composition

<!-- example: color-area/minimal-composition.tsx -->
```tsx
import { ColorArea, ColorAreaInput, ColorAreaThumb } from '@vega-ui/react';

export default function MinimalComposition() {
  return (
    <ColorArea defaultValue='#3b82f6'>
      <ColorAreaThumb />
      <ColorAreaInput axis='x' aria-label='Saturation' />
      <ColorAreaInput axis='y' aria-label='Brightness' />
    </ColorArea>
  );
}
```
<!-- /example -->

The two `ColorAreaInput`s are the controls: `axis='x'` changes the saturation, `axis='y'` the brightness. Name each with `aria-label`; the area never names them. `ColorAreaThumb` draws the point and shows the focus ring of both inputs.

## Your Own Component

The minimal composition above shows the parts in place. In an app, compose them once in a file of your own and import that component everywhere. `MyColorArea` passes its props to `ColorArea` and takes the names of the two inputs as props. See [Component recipes](../../recipes.md).

<!-- example: color-area/recipe.tsx -->
```tsx
import { ColorArea, ColorAreaInput, ColorAreaThumb, Text, type ColorAreaProps } from '@vega-ui/react';

interface MyColorAreaProps extends ColorAreaProps {
  saturationLabel: string
  brightnessLabel: string
}

export function MyColorArea({ saturationLabel, brightnessLabel, ...props }: MyColorAreaProps) {
  return (
    <ColorArea {...props}>
      <ColorAreaThumb />
      <ColorAreaInput axis='x' aria-label={saturationLabel} />
      <ColorAreaInput axis='y' aria-label={brightnessLabel} />
    </ColorArea>
  );
}

export default function Recipe() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)', justifyItems: 'start' }}>
      <Text id='highlight-shade' textStyle='label' style={{ fontWeight: 600 }}>Highlight shade</Text>
      <MyColorArea
        role='group'
        aria-labelledby='highlight-shade'
        defaultValue='#f59e0b'
        saturationLabel='Saturation'
        brightnessLabel='Brightness'
      />
    </div>
  );
}
```
<!-- /example -->

## Required Parts

- `ColorArea`: the square of the hue, the color and the pointer
- `ColorAreaInput axis='x'`: the saturation input
- `ColorAreaInput axis='y'`: the brightness input
- `ColorAreaThumb`: the point of the color and the focus ring

## Optional Parts

- `ColorPicker` around the area, to share the color with a hue `ColorSlider`, a `ColorSwatch` and other color parts

## Composition Order

1. `ColorPicker`, when other parts share the color
2. `ColorArea`
3. `ColorAreaThumb`
4. `ColorAreaInput axis='x'`
5. `ColorAreaInput axis='y'`

## Variants

- Inside a `ColorPicker`, next to a hue `ColorSlider`, or on its own with `value`, `defaultValue` and `onChangeValue`
- Opaque colors, or colors with an alpha channel through `alpha`, which the area keeps while it changes the saturation and the brightness
- sRGB hex values, or `color(display-p3 …)` values with `colorSpace="display-p3"`
- Any size through `--color-area-size` or a `width`; it stays square

## Related Docs

- [Anatomy](./anatomy.md)
- [Examples](./examples.md)
- [Patterns](./patterns.md)
- [API](./api.md)
- [Styling](./styling.md)
- [Accessibility](./accessibility.md)
- [Comparison](./comparison.md)
- [Troubleshooting](./troubleshooting.md)
- [ColorPicker](../color-picker/index.md), [ColorSlider](../color-slider/index.md), [ColorField](../color-field/index.md)

## Edge Cases

- Inside a `ColorPicker` the area edits the color of the picker, and its own `value`, `defaultValue`, `onChangeValue`, `alpha` and `colorSpace` are not used.
- The inputs hold whole percents from `0` to `100`. Moving one axis rounds the other to a whole percent too, so `#3b82f6` becomes `#3880f5`, not only a more saturated `#3b82f6`.
- The square shows the hue of the color. Gray, white and black have no hue, so an area that starts with one shows red; a color that becomes gray or black while it is edited keeps its last hue.
- In a right-to-left layout the saturation grows to the left, for the pointer and for the arrow keys.

## Common Mistakes

- Leaving the two inputs without `aria-label`: they are visually hidden, so their names are all a screen reader gets.
- Leaving out `ColorAreaThumb`: the inputs are hidden, so the thumb is the only visible focus ring.
- Setting `value` on an area inside a `ColorPicker`: set it on the picker.
- Expecting the area to change the hue: pair it with a hue `ColorSlider` in a `ColorPicker`.
