# KbdShortcut Accessibility

## Labeling

- `KbdShortcut` does not label controls or regions and never sets `aria-label`.

## Keyboard Behavior

- `KbdShortcut` has no keyboard behavior. It shows a shortcut but does not handle it; the app listens for the keys.

## Focus Behavior

- `KbdShortcut` is not focusable.

## Screen Reader Semantics

- The component renders `<kbd>` with no announced role, so screen readers read its keys and separators in order.
- Symbols such as `⌘`, `⌥`, `⇧` and `⌃` may be read oddly or skipped. Prefer text names, or hide each symbol with `aria-hidden` and add its name with `VisuallyHidden`.
- When the control has the shortcut in `aria-keyshortcuts`, mark the visual `KbdShortcut` with `aria-hidden` so the shortcut is not read twice.

## Accessibility Risks

- a shortcut written only with symbols where users need to know it
- a shortcut that is shown but never handled, or handled but never exposed through `aria-keyshortcuts`
- a shortcut shown only in a tooltip, which touch users never see
