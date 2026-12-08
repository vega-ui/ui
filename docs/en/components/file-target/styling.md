# FileTarget Styling

## Overview

`FileTarget` has no look of its own and no class of its own: style it with your class and its data attributes. The marks follow the drag, so a dashed area, an outline around an image well or a hint over a chat window shows only while files are over it.

## Public CSS Variables

`FileTarget` reads no CSS variables. The examples use the tokens of the theme:

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--border-color` | `.fileTargetArea` | Dashed border at rest. |
| `--color-primary-500` | `.fileTargetArea`, `.fileTargetWell`, `.fileTargetDropHint` | Border, outline and tint while files it can take are dragged over it. |
| `--color-error` | `.fileTargetArea` | Border while the dragged files cannot be taken. |
| `--background-color` | `.fileTargetDropHint` | Base of the hint that covers the chat window. |

## Part-Level Variables

- `FileTarget` is a plain `div` with no styles, or the element you pass with `asChild`.
- A hint over the target, like the one of the chat window, is an element of yours inside it, with `position: absolute`, `pointer-events: none` and `aria-hidden`, shown by the mark of the target.

## State And Variant Interaction

- `[data-dragging]`: files the target can take are dragged over it.
- `[data-rejecting]`: the dragged files cannot be taken, by their types or their count. It does not appear when the types are unknown or `accept` names extensions; the files are then sorted on the drop.
- `[data-disabled]`: the target is disabled; a `FileFieldTarget` also by its `FileField` or its input.
- The marks never appear together, and both go away when the files leave the target or are dropped.

## Examples

The classes of the examples: a dashed area, an outline around an image well and a hint over a chat window.

<!-- example: file-target/examples.css -->
```css
.fileTargetArea {
  display: grid;
  justify-items: center;
  gap: var(--spacing-4);
  padding: var(--spacing-14) var(--spacing-12);
  border: 1px dashed var(--border-color);
  border-radius: var(--radius-5);
  text-align: center;
  transition: border-color var(--transition-state-delay) ease, background-color var(--transition-state-delay) ease;
}

.fileTargetArea:where([data-dragging]) {
  border-style: solid;
  border-color: var(--color-primary-500);
  background-color: color-mix(in oklch, var(--color-primary-500) 8%, transparent);
}

.fileTargetArea:where([data-rejecting]) {
  border-color: var(--color-error);
  background-color: color-mix(in oklch, var(--color-error) 8%, transparent);
}

.fileTargetArea:where([data-disabled]) {
  --text-color: var(--disable-text-color);
  color: var(--disable-text-color);
  border-color: transparent;
  background-color: var(--disable-background-color);
}

.fileTargetWell {
  border-radius: var(--radius-5);
  outline: 2px solid transparent;
  outline-offset: var(--spacing-2);
  transition: outline-color var(--transition-state-delay) ease;
}

.fileTargetWell:where([data-dragging]) {
  outline-color: var(--color-primary-500);
}

.fileTargetChat {
  position: relative;
}

.fileTargetDropHint {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: var(--spacing-3);
  border: 1px solid var(--color-primary-500);
  border-radius: inherit;
  background-color: color-mix(in oklch, var(--color-primary-500) 10%, var(--background-color));
  color: var(--color-primary-500);
  font-size: var(--text-font-size-2);
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--transition-state-delay) ease;
}

.fileTargetChat:where([data-dragging]) .fileTargetDropHint {
  opacity: 1;
}

@media (prefers-reduced-motion: reduce) {
  .fileTargetArea,
  .fileTargetWell,
  .fileTargetDropHint {
    transition: none;
  }
}
```
<!-- /example -->

## Do Not Override

- Do not show the dragging look by `:hover`: it does not tell a drag of files from a pointer passing by, and the look must follow `[data-dragging]` to match the drop the browser allows.
- Do not let a hint over the target catch the pointer: with `pointer-events` on it, the drag leaves the target and the marks go away.
- Do not hide the `FileFieldTrigger` inside the target until a drag: it is the only way to give files without dragging.
