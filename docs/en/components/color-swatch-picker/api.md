# ColorSwatchPicker API

## Root Props

<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `multiple` | `Multiple` | `false` | No | Picks several colors, as checkboxes, instead of one, as radio buttons. A multiple picker is not bound to an enclosing `ColorPicker`. |
| `value` | `Selection<Multiple>` | — | No | Controlled picked color, or colors with `multiple`. A color matches a swatch of the same color in any format, like `#F00` and `#ff0000`. Inside a `ColorPicker` the picked color is the color of the picker, and a swatch matches it in the format of the picker, so a swatch the picker rounds to a hex stays checked. |
| `defaultValue` | `Selection<Multiple>` | — | No | Initially picked color, or colors with `multiple`, for uncontrolled usage. The checked state then lives in the native inputs. |
| `onChangeValue` | `(value: Selection<Multiple>) => void` | — | No | Called with the `value` of the picked swatch, or of every checked swatch with `multiple`, when the user picks one. |
| `name` | `string` | — | No | Form field name of the swatches: the picked colors are submitted under it. |
| `disabled` | `boolean` | — | No | Disables every swatch. |
| `required` | `Multiple extends true ? never : boolean` | — | No | Requires a pick before the form submits, like the `required` of native radio buttons. Not available with `multiple`: native checkboxes have no group requirement, every required checkbox would have to be checked. |
| `size` | `ColorSwatchSize` | `'md'` | No | Size of the swatches. |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref to the root element. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts

- `ColorSwatchPickerItem`: one swatch, a native `<input type="radio">`, or `type="checkbox"` with `multiple`.

### `ColorSwatchPickerItem`

<!-- AUTO-GENERATED:PART_API:ColorSwatchPickerItem:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | — | Yes | The color of the swatch, any CSS color, or `''` for a "no color" swatch drawn struck through. It is also the value submitted with the form and reported by `onChangeValue`. |
| `ref` | `Ref<HTMLInputElement>` | — | No | Ref to the native `<input>` element. |

Also accepts all `<input>` attributes.
<!-- AUTO-GENERATED:PART_API:ColorSwatchPickerItem:end -->

## Types

- `ColorSwatchPickerProps`
- `ColorSwatchPickerItemProps`

## State Model

- The root owns the picked color, or the picked colors with `multiple`. `value` and `defaultValue` are a color string, or an array of color strings with `multiple`; `onChangeValue` reports the same shape.
- Colors are compared as colors, not as text: `'#F00'`, `'#ff0000'` and `'#ff0000ff'` all match the swatch `value='#ff0000'`. The comparison keeps the alpha, so `'#ff000080'` does not match an opaque red.
- `onChangeValue` reports the `value` of the picked swatch exactly as it is written on `ColorSwatchPickerItem`. With `multiple` it reports every checked swatch: the ones already checked first, the newly checked one last.
- Uncontrolled, the checked state lives in the native inputs: `defaultValue` becomes `defaultChecked`, and a form reset restores it natively. Controlled, `value` decides `checked` on every render; a `value` that matches no swatch leaves all of them unchecked. A form reset keeps the swatch of a controlled `value`, or of the color of an enclosing `ColorPicker`, checked; set the value you want in `onReset` of the form.
- Inside a `ColorPicker`, a single-color picker is bound to the picker: the checked swatch is the one that matches the color of the picker, and a pick sets that color. `value` and `defaultValue` are ignored there; `onChangeValue` is still called with the picked swatch. With `multiple` the picker is not bound and works as on its own.
- `name`, `required` and `disabled` on the root land on every swatch, like the attributes of a native radio group. The browser groups radio buttons by `name`, so a single-color picker needs one for the arrows, the single tab stop and the single checked swatch; `disabled` on one `ColorSwatchPickerItem` disables only that swatch.
- `onChange` on a `ColorSwatchPickerItem` runs first; calling `event.preventDefault()` in it skips the pick, so neither `onChangeValue` nor the enclosing `ColorPicker` sees it.
- Each swatch draws its `value` as a CSS color, over a checkerboard that shows through a translucent color.
- `value=''` is a "no color" swatch: it draws a diagonal line over the background, gets `data-empty`, and has a ring when checked. Picking it reports `''`, and a form submits an empty string under `name`. `''` matches only `''`, never a color.
- Inside a `ColorPicker` a "no color" pick sets the value of the picker to `''`: a `ColorSwatch` is struck through, and `ColorArea` and `ColorSlider` keep showing the last color. Inside a `ColorField` it clears the field, so its value is `''`.
