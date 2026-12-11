# ColorSwatchPicker

## Doc Profile

`advanced interactive`

## Summary

`ColorSwatchPicker` is a [compound component](../../glossary.md#compound-component) for picking a color from a palette of swatches. It is a group of native radio buttons, or checkboxes with `multiple`, each drawn in its color: the arrows, `name`, `required`, form submission and reset work as they do for native inputs. Values are colors, such as a lowercase `#rrggbb` like a native `<input type="color">`, or `''` for a "no color" swatch, and a value matches a swatch of the same color in any format. Inside a `ColorPicker` it shows and sets the color of the picker.

## Imports

```tsx
import {
  ColorSwatchPicker,
  ColorSwatchPickerItem,
  type ColorSwatchPickerProps,
} from '@vega-ui/react';
```

## Exported Types

- `ColorSwatchPickerProps`
- `ColorSwatchPickerItemProps`

## Minimal Composition

<!-- example: color-swatch-picker/minimal-composition.tsx -->
```tsx
import { ColorSwatchPicker, ColorSwatchPickerItem } from '@vega-ui/react';

export default function MinimalComposition() {
  return (
    <ColorSwatchPicker aria-label='Accent color' name='accent' defaultValue='#007aff'>
      <ColorSwatchPickerItem value='#ff3b30' aria-label='Red' />
      <ColorSwatchPickerItem value='#ff9500' aria-label='Orange' />
      <ColorSwatchPickerItem value='#34c759' aria-label='Green' />
      <ColorSwatchPickerItem value='#007aff' aria-label='Blue' />
      <ColorSwatchPickerItem value='#af52de' aria-label='Purple' />
    </ColorSwatchPicker>
  );
}
```
<!-- /example -->

Every `ColorSwatchPickerItem` is a native `<input type="radio">` with the color as its `value`, and `name` on the root lands on all of them. Like native radio buttons, the swatches form one group only with a shared `name`, and the picker does not make one up: without it several swatches can stay checked and the arrows do not move between them. With `name`, the arrows move between the swatches, the group is one tab stop, and picking one unchecks the others. A `multiple` picker needs `name` only to submit its colors with a form. Name the group with `aria-label` or `aria-labelledby`, and every swatch with the name of its color: the swatch shows only the color, so without an `aria-label` a screen reader announces nothing.

## Your Own Component

The minimal composition above shows the parts in place. In an app, compose them once in a file of your own and import that component everywhere. `MyColorSwatchPicker` takes the palette as a `colors` array of values and names, requires `name` so the swatches always form one group, passes the other props to `ColorSwatchPicker`, and keeps its `Multiple` type parameter, so `multiple` still types `value` as an array. See [Component recipes](../../recipes.md).

<!-- example: color-swatch-picker/recipe.tsx -->
```tsx
import { useId } from 'react';
import { ColorSwatchPicker, ColorSwatchPickerItem, Label, type ColorSwatchPickerProps } from '@vega-ui/react';

export interface Swatch {
  value: string
  label: string
}

interface MyColorSwatchPickerProps<Multiple extends boolean = false> extends Omit<ColorSwatchPickerProps<Multiple>, 'children' | 'name'> {
  name: string
  colors: Swatch[]
}

export function MyColorSwatchPicker<Multiple extends boolean = false>({ colors, ...props }: MyColorSwatchPickerProps<Multiple>) {
  return (
    <ColorSwatchPicker<Multiple> {...props}>
      {colors.map((color) => <ColorSwatchPickerItem key={color.value} value={color.value} aria-label={color.label} />)}
    </ColorSwatchPicker>
  );
}

const CALENDAR_COLORS: Swatch[] = [
  { value: '#ff3b30', label: 'Red' },
  { value: '#ff9500', label: 'Orange' },
  { value: '#ffcc00', label: 'Yellow' },
  { value: '#34c759', label: 'Green' },
  { value: '#007aff', label: 'Blue' },
  { value: '#af52de', label: 'Purple' },
  { value: '#a2845e', label: 'Brown' },
];

export default function Recipe() {
  const labelId = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)', width: '100%', maxWidth: 320 }}>
      <Label id={labelId}>Calendar color</Label>
      <MyColorSwatchPicker aria-labelledby={labelId} name='calendarColor' size='sm' defaultValue='#34c759' colors={CALENDAR_COLORS} />
    </div>
  );
}
```
<!-- /example -->

## Required Parts

- `ColorSwatchPicker`: the group, its picked color or colors, `name`, `required`, `disabled` and the swatch size
- `ColorSwatchPickerItem`: one swatch, a native radio button or checkbox of one color

## Optional Parts

- None. Put the swatches in any order; the group wraps them in rows.

## Composition Order

1. `ColorSwatchPicker`
2. `ColorSwatchPickerItem`, one per color

## Variants

- One color, as radio buttons, or several colors with `multiple`, as checkboxes
- Uncontrolled with `defaultValue`, controlled with `value` and `onChangeValue`, or bound to an enclosing `ColorPicker`
- Round swatches by default, or rounded squares through the `--color-swatch-br-ratio` CSS variable on the root, see [Styling](./styling.md)
- `size`: `xs`, `sm`, `md` (default), `lg` or `xl`
- Opaque or translucent swatch colors: a translucent color shows a checkerboard through it
- A "no color" swatch, `value=''`, drawn struck through: see [Offer No Color](./patterns.md#offer-no-color)

## Related Docs

- [Anatomy](./anatomy.md)
- [Examples](./examples.md)
- [Patterns](./patterns.md)
- [API](./api.md)
- [Styling](./styling.md)
- [Accessibility](./accessibility.md)
- [Comparison](./comparison.md)
- [Troubleshooting](./troubleshooting.md)

## Edge Cases

- `value`, `defaultValue` and the swatch values are compared as colors: `'#F00'`, `'#ff0000'` and `'#ff0000ff'` match the same swatch.
- `onChangeValue` reports the `value` of the swatch as it is written, not a normalized color; inside a `ColorPicker` the picker reports its color in its own format.
- A `value` that matches no swatch leaves every swatch unchecked; inside a `ColorPicker` that happens whenever the picker holds a color that is not in the palette.
- A translucent swatch inside a `ColorPicker` without `alpha` sets the opaque color, so the swatch does not stay checked.
- `value=''` is no color: picking it reports `''`. Inside a `ColorPicker` it sets the value of the picker to `''` and the other parts keep the last color; inside a `ColorField` it clears the field. `''` matches only `''`.
- With `multiple`, the picker is not bound to an enclosing `ColorPicker`: one color cannot be several swatches.

## Common Mistakes

- Leaving out `name` on a single-color picker: like native radio buttons without a `name`, the swatches are not one group, so an uncontrolled picker can end up with two swatches checked and every swatch becomes a tab stop.
- Leaving the swatches without an `aria-label`: a swatch has no text.
- Naming the group only with a visual heading that is not linked through `aria-labelledby`.
- Expecting `required` with `multiple`: it does not type-check, because native checkboxes have no group requirement. Check "at least one color" in the submit handler.
- Expecting `onChangeValue` to normalize a value written in uppercase or short hex; it reports the swatch `value` as written.
- Passing `value` or `defaultValue` to a single-color picker inside a `ColorPicker`: the picker color wins.
