# NumberField API

## Root Props


<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `value` | `number` | — | No | Controlled value. `NaN` means the field is empty. |
| `defaultValue` | `number` | `NaN` | No | Initial value for uncontrolled usage. Defaults to `NaN`, an empty field. |
| `onChangeValue` | `(value: number) => void` | — | No | Called with the number when it changes, `NaN` when the field is emptied. |
| `step` | `number` | `1` | No | Amount to increment or decrement the value by when using arrow keys or spinner controls. |
| `min` | `number` | `Number.MIN_SAFE_INTEGER` | No | Minimum allowed value for the input. Enforced both via HTML attributes and internal logic. |
| `max` | `number` | `Number.MAX_SAFE_INTEGER` | No | Maximum allowed value for the input. |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref forwarded to the element. |
| `changeOnWheel` | `boolean` | `true` | No | Enables changing the value with the mouse wheel when focused. |
| `allowEmpty` | `boolean` | `true` | No | Allows the field to be empty (null/undefined) instead of defaulting to 0. Useful for optional numeric inputs. |
| `maximumFractionDigits` | `number` | `2` | No | Maximum number of digits allowed after the decimal point. This property controls numeric precision when the value is entered or adjusted via increment/decrement actions. It is commonly used for currency values, measurements, or ratings where fractional precision must be constrained. Example: `maximumFractionDigits={0}` → integers only; `maximumFractionDigits={2}` → up to two decimal places |
| `minimumFractionDigits` | `number` | `0` | No | Minimum number of digits after the decimal separator. When the focus leaves, and when the field writes a number, the fraction is padded with zeros: `12.5` becomes `12.50` with `2`. Typing is not padded. |
| `decimalSeparator` | `string` | `'.'` | No | Character that separates the fraction. Typing it starts the fraction, and so do a dot and a comma that are not the `groupSeparator`. Use `getNumberSeparators(locale).decimal` from `@vega-ui/i18n` for the separator of a locale. |
| `groupSeparator` | `string` | `'\u00a0'` | No | Character the field groups thousands with; `''` turns grouping off, for years and IDs. The user never types it: the field inserts it. Use `getNumberSeparators(locale).group` from `@vega-ui/i18n` for the separator of a locale. |
| `disabled` | `boolean` | — | No | Disables the entire NumberField. |
| `size` | `TextFieldSize` | `'md'` | No | Visual size of the text field. Affects padding, font size, and overall height. 'sm': Compact input; 'md': Default; 'lg': Spacious layout |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts

- `NumberFieldInput`: numeric input bound to context.
- `NumberFieldIncrementButton`: increment control.
- `NumberFieldDecrementButton`: decrement control.

### `NumberFieldDecrementButton`

<!-- AUTO-GENERATED:PART_API:NumberFieldDecrementButton:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | — | No | When true, renders the button as a child component using `Slot` (e.g., from Radix UI). Enables polymorphic rendering — useful for making the button act as a link or custom tag. |
| `size` | `ButtonSize` | — | No | Defines the size of the button. Affects padding, font size, and overall dimensions. Without it the button follows the size of the group around it, `'md'` outside one. |
| `variant` | `ButtonBaseVariant` | — | No | Defines the visual style of the button, affecting color schemes and emphasis. Without it the button follows the variant of the group around it, `'primary'` outside one. |
| `appearance` | `ButtonBaseAppearance` | — | No | Adjusts the button's structural appearance (background, border, etc.). |
| `disabled` | `boolean` | — | No | Disables the button when true. Prevents user interaction and applies a visually disabled state. With `asChild` it is set on the child, like any other prop; a link has no `disabled`, so give it `aria-disabled` and no `href` instead. |
| `className` | `string` | — | No | Optional custom CSS class for the button element. Useful for design system overrides or scoped styles. |
| `children` | `ReactNode` | — | No | Content of the button — text, icon, or any React node. |
| `ref` | `Ref<HTMLButtonElement>` | — | No | Ref forwarded to the native `<button>` element. Allows direct DOM access for focus management or measuring. |
| `square` | `false` | — | No | Makes the button a square as wide as it is high, for a single icon. Name it with `aria-label` or `aria-labelledby`. |

Also accepts all `<button>` attributes.
<!-- AUTO-GENERATED:PART_API:NumberFieldDecrementButton:end -->

### `NumberFieldIncrementButton`

<!-- AUTO-GENERATED:PART_API:NumberFieldIncrementButton:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | — | No | When true, renders the button as a child component using `Slot` (e.g., from Radix UI). Enables polymorphic rendering — useful for making the button act as a link or custom tag. |
| `size` | `ButtonSize` | — | No | Defines the size of the button. Affects padding, font size, and overall dimensions. Without it the button follows the size of the group around it, `'md'` outside one. |
| `variant` | `ButtonBaseVariant` | — | No | Defines the visual style of the button, affecting color schemes and emphasis. Without it the button follows the variant of the group around it, `'primary'` outside one. |
| `appearance` | `ButtonBaseAppearance` | — | No | Adjusts the button's structural appearance (background, border, etc.). |
| `disabled` | `boolean` | — | No | Disables the button when true. Prevents user interaction and applies a visually disabled state. With `asChild` it is set on the child, like any other prop; a link has no `disabled`, so give it `aria-disabled` and no `href` instead. |
| `className` | `string` | — | No | Optional custom CSS class for the button element. Useful for design system overrides or scoped styles. |
| `children` | `ReactNode` | — | No | Content of the button — text, icon, or any React node. |
| `ref` | `Ref<HTMLButtonElement>` | — | No | Ref forwarded to the native `<button>` element. Allows direct DOM access for focus management or measuring. |
| `square` | `false` | — | No | Makes the button a square as wide as it is high, for a single icon. Name it with `aria-label` or `aria-labelledby`. |

Also accepts all `<button>` attributes.
<!-- AUTO-GENERATED:PART_API:NumberFieldIncrementButton:end -->

### `NumberFieldInput`

<!-- AUTO-GENERATED:PART_API:NumberFieldInput:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLInputElement>` | — | No | Ref forwarded to the underlying native `<input>` element. |

Also accepts all `<input>` attributes.
<!-- AUTO-GENERATED:PART_API:NumberFieldInput:end -->

## Types

- `NumberFieldProps`
- `NumberFieldInputProps`
- `NumberFieldIncrementProps`
- `NumberFieldDecrementProps`
- `NumberFieldSize`

## State Model

- The root tracks whether the current value is at min or max.
- Arrow keys and optional wheel events step the value through root logic. Like `<input type="number">`, the wheel steps only the focused field; without focus it scrolls the page.
- A `readOnly` `NumberFieldInput` does not step from the arrow keys or the wheel, and the stepper buttons are disabled, like the spin buttons of a native `readonly` number input.
- A step keeps the decimals of the value and of `step` (`0.7` + `0.1` gives `0.8`).
- The text uses `decimalSeparator` and `groupSeparator`, a dot and a no-break space by default; `getNumberSeparators(locale)` from `@vega-ui/i18n` gives the separators of a locale. A dot or a comma that is not the group separator also starts the fraction, a typed group separator is left out because the field inserts its own, and a pasted number written with the separators of the field is read whole. `groupSeparator=''` turns grouping off.
- `minimumFractionDigits` pads the fraction with zeros when the focus leaves and when the field writes a number itself (a step, `value`, `defaultValue`), never while typing.
- A root `onKeyDown` runs after the built-in arrow handling and does not replace it.
- The root takes `value`, `defaultValue` and `onChangeValue` as a number, `NaN` for an empty field; `NumberFieldInput` shows the formatted text and still fires its own `onChange` and `onInput`. A form reset restores `defaultValue` unless the field is controlled.
- The browser does not count a text written by the field as an edit of the user, so the field reports the edit itself: when the user leaves `NumberFieldInput` after changing its text, the input fires a native `change` event and gets `data-user-edited`. A step from the arrow keys, the wheel or the stepper buttons fires `change` at once and is not reported again on leaving. A value set through `value` does not mark the field, and a form reset removes the attribute.
- The stepper buttons run your `onClick` first: `event.preventDefault()` in it keeps the value as it is.
