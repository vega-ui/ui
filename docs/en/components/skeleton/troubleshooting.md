# Skeleton Troubleshooting

## An Empty Skeleton Is Invisible

### Symptom

An empty `Skeleton` takes no space.

### Likely Cause

It has no size. An empty `Skeleton` is an `inline-block` `<span>` with no content.

### How To Verify

- check the computed `width` and `height` of the element

### Fix

Give it a `width` and `height` with `style` or `className`, or wrap the real content instead.

## The Content Flashes Blank Before The Placeholder

### Symptom

For a moment the content is empty before the fill appears.

### Likely Cause

The placeholder appears after a 300 ms delay on purpose, so fast loads never flash.

### How To Verify

- measure how long the data takes to arrive

### Fix

Nothing to fix for fast loads. If the blank moment looks wrong, check that `loading` does not turn true for a short refresh of data that is already shown.

## A Control Cannot Be Focused

### Symptom

A button or a field inside `Skeleton` ignores clicks and Tab.

### Likely Cause

`loading` is still true, and the element is `inert`.

### How To Verify

- check for `data-loading` on the element

### Fix

Set `loading={false}` when the data arrives.
