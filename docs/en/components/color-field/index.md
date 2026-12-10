# ColorField

## Doc Profile

`advanced interactive`

## Summary

`ColorField` is a [compound component](../../glossary.md#compound-component) for one color in a form, the counterpart of a native `<input type="color">` that can also be typed: a masked text input for a hex color plus an optional picker popover. Its value is a lowercase `#rrggbb`, like the native input, or `#rrggbbaa` with `alpha`, where the native input gives `color(srgb r g b / a)`, so the value always equals the typed text. It is also a [`ColorPicker`](../color-picker/index.md) for the color parts inside it: a `ColorSwatch` in the trigger shows the color, and a `ColorArea`, `ColorSlider` or `ColorSwatchPicker` in the popover picks it.

## Imports

```tsx
import {
  ColorField,
  ColorFieldInput,
  ColorFieldTrigger,
  type ColorFieldProps,
} from '@vega-ui/react';
```

## Exported Types

- `ColorFieldProps`
- `ColorFieldInputProps`
- `ColorFieldTriggerProps`

## Minimal Composition

<!-- example: color-field/minimal-composition.tsx -->
```tsx
import {
  ColorArea,
  ColorAreaInput,
  ColorAreaThumb,
  ColorField,
  ColorFieldInput,
  ColorFieldTrigger,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  ColorSwatch,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SliderThumb,
  SliderThumbInput,
} from '@vega-ui/react';

export default function MinimalComposition() {
  return (
    <ColorField defaultValue='#3b82f6' style={{ width: '100%', maxWidth: 240 }}>
      <Popover placement='bottom-start'>
        <PopoverTrigger asChild>
          <ColorFieldTrigger square aria-label='Choose brand color'>
            <ColorSwatch size='xs' />
          </ColorFieldTrigger>
        </PopoverTrigger>
        <PopoverContent role='dialog' aria-label='Choose brand color'>
          <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: 224 }}>
            <ColorArea style={{ width: '100%' }}>
              <ColorAreaThumb />
              <ColorAreaInput axis='x' aria-label='Saturation' />
              <ColorAreaInput axis='y' aria-label='Brightness' />
            </ColorArea>
            <ColorSlider channel='hue'>
              <ColorSliderTrack />
              <SliderThumb>
                <SliderThumbInput aria-label='Hue' />
                <ColorSliderThumb />
              </SliderThumb>
            </ColorSlider>
          </div>
        </PopoverContent>
      </Popover>
      <ColorFieldInput aria-label='Brand color' placeholder='#rrggbb' />
    </ColorField>
  );
}
```
<!-- /example -->

`ColorFieldTrigger` is the `PopoverTrigger` of a `Popover` whose content is a dialog of color parts. The parts need no `ColorPicker` of their own: the field is their picker, so a pick writes the hex into the input.

## Your Own Component

The minimal composition above shows the parts in place. In an app, compose them once in a file of your own and import that component everywhere. `MyColorField` passes its props to `ColorField`, its `id`, `name` and `placeholder` to the input, and takes the names of the picker and of its channels as props. See [Component recipes](../../recipes.md).

<!-- example: color-field/recipe.tsx -->
```tsx
import { useId } from 'react';
import {
  ColorArea,
  ColorAreaInput,
  ColorAreaThumb,
  ColorField,
  ColorFieldInput,
  ColorFieldTrigger,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  ColorSwatch,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SliderThumb,
  SliderThumbInput,
  type ColorFieldProps,
} from '@vega-ui/react';

interface MyColorFieldProps extends ColorFieldProps {
  name?: string
  placeholder?: string
  pickerLabel: string
  saturationLabel: string
  brightnessLabel: string
  hueLabel: string
}

export function MyColorField({ id, name, placeholder, pickerLabel, saturationLabel, brightnessLabel, hueLabel, ...props }: MyColorFieldProps) {
  return (
    <ColorField {...props}>
      <Popover placement='bottom-start'>
        <PopoverTrigger asChild>
          <ColorFieldTrigger square aria-label={pickerLabel}>
            <ColorSwatch size='xs' />
          </ColorFieldTrigger>
        </PopoverTrigger>
        <PopoverContent role='dialog' aria-label={pickerLabel}>
          <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: 224 }}>
            <ColorArea style={{ width: '100%' }}>
              <ColorAreaThumb />
              <ColorAreaInput axis='x' aria-label={saturationLabel} />
              <ColorAreaInput axis='y' aria-label={brightnessLabel} />
            </ColorArea>
            <ColorSlider channel='hue'>
              <ColorSliderTrack />
              <SliderThumb>
                <SliderThumbInput aria-label={hueLabel} />
                <ColorSliderThumb />
              </SliderThumb>
            </ColorSlider>
          </div>
        </PopoverContent>
      </Popover>
      <ColorFieldInput id={id} name={name} placeholder={placeholder} />
    </ColorField>
  );
}

export default function Recipe() {
  const id = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 240 }}>
      <Label htmlFor={id}>Link color</Label>
      <MyColorField
        id={id}
        name='linkColor'
        defaultValue='#0a84ff'
        placeholder='#rrggbb'
        pickerLabel='Choose link color'
        saturationLabel='Saturation'
        brightnessLabel='Brightness'
        hueLabel='Hue'
      />
    </div>
  );
}
```
<!-- /example -->

## Required Parts

- `ColorField`: root state, the color and its format
- `ColorFieldInput`: the typed hex

## Optional Parts

- `ColorFieldTrigger`: the button that opens the picker popover
- `ColorSwatch`: the color, in the trigger or next to the input
- `ColorArea`, `ColorSlider`, `ColorSwatchPicker`: color parts in the popover that pick the color; a `ColorSwatchPickerItem value=''` clears the field

## Composition Order

1. `ColorField`
2. `Popover` with a `PopoverContent role='dialog'`, before the input: the swatch reads first, its code after it
3. `PopoverTrigger asChild` with `ColorFieldTrigger` and a `ColorSwatch`
4. `PopoverContent` with the color parts
5. `ColorFieldInput`

## Variants

- Input only, input with a `ColorSwatch`, or input with a picker popover
- Picker of a `ColorArea` and a hue `ColorSlider`, of presets in a `ColorSwatchPicker`, or of both
- Opaque `#rrggbb`, or `#rrggbbaa` with `alpha` and an opacity `ColorSlider`
- Sizes `sm`, `md` and `lg` through `size`; the trigger follows the size of the field

## Related Docs

- [Anatomy](./anatomy.md)
- [Examples](./examples.md)
- [Patterns](./patterns.md)
- [API](./api.md)
- [Styling](./styling.md)
- [Accessibility](./accessibility.md)
- [Comparison](./comparison.md)
- [Troubleshooting](./troubleshooting.md)
- [ColorArea](../color-area/index.md), [ColorSlider](../color-slider/index.md), [ColorSwatch](../color-swatch/index.md), [ColorSwatchPicker](../color-swatch-picker/index.md)

## Edge Cases

- While the typed text is not a whole color, the value is `''`, the swatch is struck through as no color and the input is invalid as a format mismatch.
- A short `#f80` is expanded to `#ff8800` when the focus leaves the input; until then it is incomplete.
- With `alpha`, six digits are an opaque color: typing `#ff8000` reports `#ff8000ff`.
- `defaultValue` and `value` read any CSS color, in any case: `#ABCDEF` shows `#abcdef`, `red` shows `#ff0000`, and an `oklch()` or `color(display-p3 …)` value is converted to an sRGB hex, clipped to its gamut.

## Common Mistakes

- Expecting a short `#f80` to be a value before the input loses the focus.
- Wrapping the popover parts in a `ColorPicker` of their own: they would edit that picker, not the field.
- Leaving the trigger, the popover dialog or the channel inputs without a name.
- Expecting `onChangeValue` on every keystroke: it reports a color once the text is a whole color, and `''` when an edit breaks it.
