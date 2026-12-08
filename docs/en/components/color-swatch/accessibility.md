# ColorSwatch Accessibility

## Labeling

- A swatch next to text that names the color needs no label of its own: it is decorative.
- When the swatch alone tells the color, give it `role='img'` and an `aria-label` with the color name, for example "Olive". The swatch never adds a label of its own.
- Inside a `Button` or a `ColorFieldTrigger`, name the button, not the swatch.
- A swatch of no color, `''`, is a struck-through surface: when it carries meaning, say "No color" in text or in its `aria-label`.

## Keyboard Behavior

- `ColorSwatch` takes no focus and has no keys.

## Focus Behavior

- The swatch is not focusable. For a color users can pick, use `ColorSwatchPicker`, whose swatches are native radio buttons.

## Screen Reader Semantics

- The root is a `<span>` with no role and no content, so screen readers skip it.
- With `role='img'` and `aria-label` it is announced as an image with that name.
- A `title` shows the name on hover for pointer users; it is not a replacement for `aria-label`.

## Accessibility Risks

- A meaningful color shown only by a bare swatch.
- Color names that only say "Color 1"; name the color or what it stands for.
- Low contrast between a light swatch and a light surface: keep the inner border.
