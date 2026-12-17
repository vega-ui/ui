# Avatar Styling

## Overview

`Avatar` styling is concentrated in the root identity surface, with child parts inheriting its size and colors.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--avatar-size` | `Avatar` and child parts | Overall avatar dimensions. Set by `size` or inherited from an `AvatarStack`; `md` without either. |
| `--avatar-background-color` | `Avatar` | Background color. Set by `variant` or inherited from an `AvatarStack`; `primary` without either. |
| `--avatar-color` | `Avatar` | Text and icon color. Set by `variant` or inherited from an `AvatarStack`; `primary` without either. |
| `--avatar-br-ratio` | `Avatar` | Border-radius ratio. |

## Part-Level Variables

- `Avatar`: root size, color, and clipping surface.
- `AvatarImage`: image content clipped to the root.
- `AvatarFallback`: text fallback sized against the root.
- `AvatarIcon`: icon fallback aligned to the root size.

## State And Variant Interaction

- `size` maps directly to spacing tokens through `data-size`, which the avatar has only when `size` is passed.
- `variant` sets `--avatar-background-color` and `--avatar-color` through `data-variant`, which the avatar has only when `variant` is passed.
- Without `size` or `variant`, the avatar takes these variables from an enclosing `AvatarStack`, or the `md` and `primary` values.
- Fallback readability depends heavily on chosen size.

## Examples

<!-- example: avatar/examples.css -->
```css
.roundedAvatar {
  --avatar-br-ratio: 0.5;
}
```
<!-- /example -->

<!-- example: avatar/styling-examples.css -->
```css
.compactAvatar {
  --avatar-size: 20px;
}
```
<!-- /example -->

## Do Not Override

- Do not allow fallback text to outgrow the chosen size.
- Do not remove clipping if images still depend on the root shape.
- Do not rely on color alone to distinguish variant meaning.
