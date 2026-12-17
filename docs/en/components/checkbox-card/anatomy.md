# CheckboxCard Anatomy

## Overview

`CheckboxCard` is a compound selection card. The root renders a labeled card surface, while exported child parts split content, title, description, and control UI. Since the root is a `<label>`, every part renders a `<span>`, and the title is not a heading.

## Required Parts

- `CheckboxCard`: root labeled card that sets the size and variant of its checkbox
- `CheckboxCardContent`: content column for the main message
- `CheckboxCardControl`: control area for the checkbox affordance
- `CheckboxCardControlInput`: the native checkbox inside the control
- `CheckboxIndicator` (from `Checkbox`): the visible box inside the control

## Optional Parts

- `CheckboxCardTitle`
- `CheckboxCardDescription`
- `CheckboxCheckedIcon` and `CheckboxIndeterminateIcon` (from `Checkbox`): inside `CheckboxIndicator`, they show the check mark and the minus you pass as children

## Composition Order

1. `CheckboxCard`
2. `CheckboxCardContent`
3. `CheckboxCardTitle` and `CheckboxCardDescription`
4. `CheckboxCardControl`
5. `CheckboxCardControlInput` and `CheckboxIndicator` with the state icons inside the control

## Valid Composition Patterns

- plan tiles where the whole card acts as the checkbox label
- settings cards with a short title and supporting description
- horizontal or vertical layouts depending on density

## Invalid Composition Patterns

- making the control clickable but not the surrounding label/card
- using checkbox cards for mutually exclusive single choice
- letting decorative content obscure the actual checked state
