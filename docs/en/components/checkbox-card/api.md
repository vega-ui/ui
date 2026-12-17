# CheckboxCard API

## Root API


<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `orientation` | `CheckboxCardOrientation` | `'vertical'` | No | Defines the layout direction of the card content. |
| `variant` | `CheckboxVariant` | `'primary'` | No | Variant that controls the visual style of the checkbox card. Typically used to switch between brand or neutral themes. |
| `asChild` | `boolean` | — | No | If true, renders the trigger as a child element using `Slot`. This enables custom wrappers (e.g., `<a>`, `<div>`) to inherit behavior. |
| `ref` | `Ref<HTMLElement>` | — | No | Ref forwarded to the card’s root element (`<article>`, or the child element with `asChild`). Useful for DOM measurements, scrolling, or imperative logic. |
| `size` | `CardSize` | `'md'` | No | Specifies the size of the card. Affects padding, font size, and possibly layout behavior. |

Also accepts all HTML attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts API

## `CheckboxCardContent`

Primary content wrapper for title and description.

<!-- AUTO-GENERATED:PART_API:CheckboxCardContent:start -->
Also accepts all `<span>` attributes.
<!-- AUTO-GENERATED:PART_API:CheckboxCardContent:end -->

## `CheckboxCardTitle`

Short primary label.

<!-- AUTO-GENERATED:PART_API:CheckboxCardTitle:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `textStyle` | `TextStyle` | — | No | Text style from the theme: font size, line height, weight and letter spacing. Without it, the text inherits them from its parent. |
| `asChild` | `boolean` | — | No | If true, renders the text as a child component using `Slot`. Useful for compatibility with native elements or other components. |
| `ref` | `Ref<HTMLSpanElement>` | — | No | Ref to the underlying `<span>` or slotted element. Useful for measuring, focusing, or DOM manipulation. |

Also accepts all `<span>` attributes.
<!-- AUTO-GENERATED:PART_API:CheckboxCardTitle:end -->

## `CheckboxCardDescription`

Supporting text under the title.

<!-- AUTO-GENERATED:PART_API:CheckboxCardDescription:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `textStyle` | `TextStyle` | — | No | Text style from the theme: font size, line height, weight and letter spacing. Without it, the text inherits them from its parent. |
| `asChild` | `boolean` | — | No | If true, renders the text as a child component using `Slot`. Useful for compatibility with native elements or other components. |
| `ref` | `Ref<HTMLSpanElement>` | — | No | Ref to the underlying `<span>` or slotted element. Useful for measuring, focusing, or DOM manipulation. |

Also accepts all `<span>` attributes.
<!-- AUTO-GENERATED:PART_API:CheckboxCardDescription:end -->

## `CheckboxCardControl`

Visual control region for the checkbox affordance.

<!-- AUTO-GENERATED:PART_API:CheckboxCardControl:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLSpanElement>` | — | No | Ref to the `<span>` that holds the checkbox inside the card's label. |
| `size` | `CheckboxSize` | — | No | Size of the checkbox input and its visual marker. Without it, the checkbox takes the inherited `--checkbox-size` of a `CheckboxCard`, and the `md` size otherwise. |
| `variant` | `CheckboxVariant` | — | No | Visual variant of the checkbox, for theme or context switching. Without it, the checkbox takes the inherited `--checkbox-checked-*` colors of a `CheckboxCard`, and the `primary` colors otherwise. |

Also accepts all `<span>` attributes.
<!-- AUTO-GENERATED:PART_API:CheckboxCardControl:end -->

## `CheckboxCardControlInput`

The native checkbox input. Checked state is set here: `checked`, `defaultChecked`, `onChange`, `disabled` and `indeterminate`.

<!-- AUTO-GENERATED:PART_API:CheckboxCardControlInput:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `indeterminate` | `boolean` | — | No | Sets the native `indeterminate` property of the input. Often used when only some nested items are selected. It has no HTML attribute, so it is applied imperatively. |
| `ref` | `Ref<HTMLInputElement>` | — | No | The optional `ref` provides direct access to the underlying * `<input type="checkbox">` element for advanced use cases such * as focus management or imperative state inspection. |

Also accepts all `<input>` attributes.
<!-- AUTO-GENERATED:PART_API:CheckboxCardControlInput:end -->

## Parts From `Checkbox`

`CheckboxIndicator`, `CheckboxCheckedIcon` and `CheckboxIndeterminateIcon` inside `CheckboxCardControl` are the parts of [Checkbox](../checkbox/api.md), with the same props. The icon parts draw no icon of their own: pass the check mark and the minus as their children, such as `<CheckIcon strokeWidth={4} />` and `<MinusIcon strokeWidth={4} />` from any icon set.

## Types

| Type | Definition | Notes |
| --- | --- | --- |
| `CheckboxCardProps` | root prop type | Extends `Card` props. |
| `CheckboxCardContentProps` | content props | Layout wrapper props. |
| `CheckboxCardTitleProps` | title props | `Text` props on a `<span>`. |
| `CheckboxCardDescriptionProps` | description props | Secondary text props. |
| `CheckboxCardControlProps` | control props | Control wrapper props. |

## State Model

- Checked state lives on `CheckboxCardControlInput`, like on a native checkbox: uncontrolled through `defaultChecked`, controlled through `checked` and `onChange`.
- `indeterminate` on `CheckboxCardControlInput` is a visual and semantic mixed state on top of checkbox behavior.
- The root has `data-size` and `data-variant`. `CheckboxCardTitle` and `CheckboxCardDescription` inherit their text size through custom properties; the checkbox of `CheckboxCardControl` inherits `--checkbox-size` and the `--checkbox-checked-*` colors. The card sizes `sm` and `md` give it the checkbox size `md`, and `lg` gives it `lg`. `size` or `variant` on `CheckboxCardControl` wins over the card.

## Integration Notes

- Give `CheckboxCardControlInput` a `name` when native form submission matters.
- Prefer `Radio` or `SegmentedControl` for single-choice groups.
- Keep the whole card as the labeled click target rather than shrinking interaction to the tiny control.
