# Kbd Troubleshooting

## The Keys Of A Shortcut Run Together

### Symptom

Symbols like `⇧⌘N` touch each other, or a screen reader reads the shortcut as one word.

### Likely Cause

The whole shortcut is one string in one `Kbd`, so there are no separate keys to space out.

### How To Verify

- inspect the DOM: each key should be its own `<kbd>`

### Fix

Put one `Kbd` per key in [KbdShortcut](../kbd-shortcut/) to keep one plate with a gap between the keys. For a sequence, where each key is pressed on its own, put the `Kbd` side by side instead.

## Screen Readers Read The Key Twice Or Not At All

### Symptom

A button announces its shortcut twice, or a `⌘` key is skipped.

### Likely Cause

The control has `aria-keyshortcuts` and a visible `Kbd` that is not hidden, or the key shows only a symbol.

### How To Verify

- check the accessible name of the control in the browser accessibility tree
- listen to the key with a screen reader

### Fix

Add `aria-hidden` to the visual `Kbd` when the control has `aria-keyshortcuts`. Use text names, or add the name with `VisuallyHidden` next to an `aria-hidden` symbol.
