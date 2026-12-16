# KbdShortcut

## Doc Profile

`primitive`

## Summary

`KbdShortcut` shows keys pressed together on one plate. It renders semantic `<kbd>` on the `Text` contract around one [Kbd](../kbd/) per key, turns those keys into plain glyphs and sets their size, so `⇧ ⌘ N` reads as one shortcut, like in a macOS menu.

## Imports

```tsx
import { Kbd, KbdShortcut, type KbdShortcutProps } from '@vega-ui/react';
```

## Exported Types

- `KbdShortcutProps`

## Basic Usage

<!-- example: kbd-shortcut/basic-usage.tsx -->
```tsx
import { Kbd, KbdShortcut, Text } from '@vega-ui/react';

export default function BasicUsage() {
  return (
    <Text asChild textStyle='body-sm'>
      <p>
        Show all commands with{' '}
        <KbdShortcut textStyle='body-sm'>
          <Kbd>Ctrl</Kbd>+<Kbd>Shift</Kbd>+<Kbd>P</Kbd>
        </KbdShortcut>
        .
      </p>
    </Text>
  );
}
```
<!-- /example -->

## Variants

- Typography: `textStyle`, applied to the keys inside; without it, the size of the text around
- Separators: text such as `+` between the `Kbd`, or none

## Related Docs

- [Anatomy](./anatomy.md)
- [Examples](./examples.md)
- [API](./api.md)
- [Styling](./styling.md)
- [Accessibility](./accessibility.md)
- [Comparison](./comparison.md)
- [Patterns](./patterns.md)
- [Troubleshooting](./troubleshooting.md)
- [Kbd](../kbd/)

## Edge Cases

- A shortcut never wraps; a long one overflows a narrow column instead.
- In right-to-left text the keys keep the left-to-right order, as in the system menus of Arabic and Hebrew: `Shift + Enter` stays `Shift + Enter`.
- The text style of `KbdShortcut` sets the size of every key inside, and the text styles of the `Kbd` are ignored.
- `KbdShortcut` does nothing when the keys are pressed. Handle the shortcut in your app, and expose it with `aria-keyshortcuts` on the control it triggers.

## Common Mistakes

- Writing the whole shortcut as one string. Put one `Kbd` per key inside.
- Nesting keys in another `Kbd` instead of `KbdShortcut`, which draws a plate inside a plate.
- Repeating the shortcut to screen readers: when the control already has `aria-keyshortcuts`, mark the visual `KbdShortcut` with `aria-hidden`.
