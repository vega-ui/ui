# FileTarget Troubleshooting

## A Dropped File Opens In The Browser Tab

### Symptom

The user drops a file and the browser leaves the page to show it.

### Likely Cause

The drop landed outside the target, or the target is disabled, so the page does not take the drop.

### How To Verify

- Drop the file in the middle of the target, then just outside its edge.
- Check `disabled` on the target, and for a `FileFieldTarget` on the `FileField` and its input.

### Fix

- Make the target as large as the place users aim at, like the whole chat window through `asChild`.

## The Target Does Not Mark A Wrong File

### Symptom

A file of the wrong type is dragged over the target, but `data-rejecting` does not appear, and the file is rejected only on drop.

### Likely Cause

While dragging, the browser tells only MIME types. An `accept` with extensions, like `.pdf`, cannot be matched before the drop, and some browsers report no type for some files, so the target waits for the drop.

### How To Verify

- Drag the same file with `accept='application/pdf'` in place of `.pdf`, and in another browser.

### Fix

- Use MIME types in `accept` where you can, and show the files of `onRejectFiles` in text after the drop.

## `onRejectFiles` Is Not Called For A Rejected Drag

### Symptom

The target shows `data-rejecting`, the user drops, and nothing is reported.

### Likely Cause

Over a rejecting target the pointer shows a forbidden drop, and the browser does not drop at all.

### How To Verify

- Watch the pointer over the target while dragging: it shows that the drop is not allowed.

### Fix

- Nothing to fix: the user sees the refusal while dragging. Say what the target takes in its text, like "PNG, JPG or GIF".

## A Paste Of A Screenshot Does Nothing

### Symptom

The user copies a screenshot and presses <kbd>Ctrl</kbd> / <kbd>Cmd</kbd> + <kbd>V</kbd>, but the target takes nothing.

### Likely Cause

The focus is outside the target, so the paste goes elsewhere; or the target is disabled.

### How To Verify

- Check `document.activeElement` before the paste: it must be inside the target.

### Fix

- Wrap the place where users paste, like the message field, in the target, or make the whole form the target.

## The Marks Flicker While Dragging

### Symptom

`data-dragging` turns off and on as the pointer moves over the content of the target.

### Likely Cause

An element over the target, like a hint with `position: absolute`, catches the pointer, so the drag leaves the target.

### How To Verify

- Inspect the element under the pointer while dragging.

### Fix

- Give the hint `pointer-events: none`, or place it inside the target.

## The Input Of The Field Stays Empty After A Drop

### Symptom

`onAcceptFiles` reports the files, but the form submits none.

### Likely Cause

The target is a `FileTarget`, which only reports the files, or a `FileFieldTarget` outside the `FileField` whose input should take them.

### How To Verify

- Check that the target is a `FileFieldTarget` and a descendant of the `FileField` in the React tree.

### Fix

- Use [FileFieldTarget](../file-field/api.md#filefieldtarget) inside the `FileField`.
