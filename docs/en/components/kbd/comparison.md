# Kbd Comparison

## Quick Decision Rule

Use `Kbd` for keys users press. Use `Code` for text users type or read as code.

## `Kbd` vs `KbdShortcut`

- Use `Kbd` side by side when each key matters, such as a sequence like `G` then `P`.
- Use [KbdShortcut](../kbd-shortcut/) around the `Kbd` for keys pressed together: one shortcut in a menu, a list or a hint.

## `Kbd` vs `Code`

- Use `Kbd` for keys such as `Esc`, `Enter` or `Ctrl`.
- Use `Code` for commands, identifiers and file names, even when users type them.

## `Kbd` vs `Badge`

- Use `Kbd` for a key.
- Use `Badge` for status and categorization.

## Choose This Component When

- the text is a key on the keyboard
- semantic `<kbd>` matters

## Do Not Choose This Component When

- the text is code or a command
- the label only looks like a key but nothing can be pressed
