# Kbd Accessibility

## Labeling

- `Kbd` does not label controls or regions. It never sets `aria-label`; pass one yourself only when a key shows a symbol that needs a name.

## Keyboard Behavior

- `Kbd` has no keyboard behavior. It shows a key but does not handle it; the app listens for the key.

## Focus Behavior

- `Kbd` is not focusable.

## Screen Reader Semantics

- The component renders `<kbd>`. It has no role that screen readers announce, so the key is read as plain text.
- Symbols such as `⌘`, `⌥`, `⇧` and `⌃` may be read oddly or skipped. Prefer text names like `Ctrl` and `Shift`, or hide the symbol with `aria-hidden` and add the name with `VisuallyHidden`.
- When a control has the shortcut in `aria-keyshortcuts`, screen readers already announce it. Mark the visual `Kbd` inside the control or its tooltip with `aria-hidden` so the shortcut is not read twice.

## Accessibility Risks

- a key written only as a symbol where users need to know it
- a shortcut that is shown but never handled, or handled but never exposed through `aria-keyshortcuts`
