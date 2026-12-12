# Kbd

## Doc Profile

`primitive`

## Summary

`Kbd` shows a key users press. It renders semantic `<kbd>` on the `Text` contract and draws it as a small plate on a soft fill. Several `Kbd` side by side stay separate plates; for keys pressed together, put them in [KbdShortcut](../kbd-shortcut/), which draws one plate for the whole shortcut.

## Imports

```tsx
import { Kbd, type KbdProps } from '@vega-ui/react';
```

## Exported Types

- `KbdProps`

## Basic Usage

<!-- example: kbd/basic-usage.tsx -->
```tsx
import { Kbd, Text } from '@vega-ui/react';

export default function BasicUsage() {
  return (
    <Text asChild textStyle='body'>
      <p>
        Press <Kbd>Esc</Kbd> to close the panel without saving.
      </p>
    </Text>
  );
}
```
<!-- /example -->

## Variants

- Typography: `textStyle`, like `Text` and `Code`; without it, the size of the text around
- Single key: a plate on `--fills-secondary` with secondary text, at least as wide as it is tall
- Separate plates: `Kbd` side by side, when the individual keys matter, such as a sequence or a keyboard guide
- One plate for a shortcut: one `Kbd` per key inside [KbdShortcut](../kbd-shortcut/)

## Related Docs

- [Anatomy](./anatomy.md)
- [Examples](./examples.md)
- [API](./api.md)
- [Styling](./styling.md)
- [Accessibility](./accessibility.md)
- [Comparison](./comparison.md)
- [Patterns](./patterns.md)
- [Troubleshooting](./troubleshooting.md)
- [KbdShortcut](../kbd-shortcut/)

## Edge Cases

- A key never wraps inside itself. Separate plates can break onto the next line between them.
- `Kbd` shows exactly what you pass. There is no `keys` preset, and `⌘` is never swapped for `Ctrl`: pick the label for the platform in your own code.
- `Kbd` does nothing when the key is pressed. Handle the shortcut in your app, and expose it to assistive technology with `aria-keyshortcuts` on the control it triggers.

## Common Mistakes

- Using `Kbd` for code, commands or file names. Use `Code` for those.
- Writing a whole shortcut as one string in one `Kbd`. Put one `Kbd` per key in `KbdShortcut`.
- Relying on symbols such as `⌘`, `⌥` or `⇧` alone where the key matters. Screen readers may read them oddly or skip them.
