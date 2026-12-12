# KbdShortcut Troubleshooting

## The Keys Inside Ignore Their Size

### Symptom

`textStyle` on a `Kbd` inside `KbdShortcut` has no effect.

### Likely Cause

`KbdShortcut` sets the size of every key inside it.

### How To Verify

- check whether the `Kbd` sits inside a `KbdShortcut`

### Fix

Set `textStyle` on `KbdShortcut`.

## A Plate Inside A Plate

### Symptom

The keys of a shortcut sit on their own plates inside a bigger plate.

### Likely Cause

The keys are nested in another `Kbd` instead of `KbdShortcut`.

### How To Verify

- check the element around the keys

### Fix

Replace the outer `Kbd` with `KbdShortcut`.

## The Keys Run Together

### Symptom

Symbols like `⇧⌘N` touch each other, or a screen reader reads the shortcut as one word.

### Likely Cause

The keys are plain text inside `KbdShortcut`, without a `Kbd` around each.

### How To Verify

- inspect the DOM: the outer `<kbd>` should hold one `<kbd>` per key

### Fix

Wrap each key in its own `Kbd`.
