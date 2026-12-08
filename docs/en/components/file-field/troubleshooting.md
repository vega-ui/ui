# FileField Troubleshooting

## A Click On The Trigger Opens Nothing

### Symptom

The trigger looks like a button, but the picker does not open.

### Likely Cause

`FileFieldInput` is not inside `FileFieldTrigger`, or `FileField` is disabled.

### How To Verify

- Check that the input is a child of the trigger in the DOM.
- Check `disabled` on `FileField` and on the input: either disables every part.

### Fix

- Place `FileFieldInput` inside `FileFieldTrigger`.

## A Dropped File Opens In The Browser Tab

### Symptom

The user drops a file and the browser leaves the page to show it.

### Likely Cause

The drop landed outside the `FileFieldTarget`, or the field is disabled: the page does not take the drop, so the browser opens the file.

### How To Verify

- Drop the file in the middle of the target, then just outside its border.

### Fix

- Make the target as large as the place users aim at, or make the whole area, like a composer, the target.

## The Target Does Not Turn Red For A Wrong File

### Symptom

A file of the wrong type is dragged over the `FileFieldTarget`, but `data-rejecting` does not appear, and the file is rejected only on drop.

### Likely Cause

The target can only judge the MIME types the browser reports while dragging. Safari may report no type, and `accept` with extensions like `.pdf` cannot be matched before the drop, so the target does not mark them.

### How To Verify

- Drag the same file in Chrome and in Safari, and try `accept='application/pdf'` in place of `.pdf`.

### Fix

- Rely on `onRejectFiles` of the `FileFieldTarget` after the drop and show its files in text; use MIME types in `accept` where you can.

## The List Keeps Only The Last Choice

### Symptom

Choosing, dropping or pasting files a second time replaces the first ones.

### Likely Cause

This is how a file input works: every choice replaces its files.

### How To Verify

- Choose files twice in a native `<input type="file" multiple>`: it behaves the same.

### Fix

- Ask the user to choose all files at once, or add each choice to your state and clear the input, as in [Attachments uploaded at once](./patterns.md#attachments-uploaded-at-once).

## Files Of The Wrong Type Get Through

### Symptom

A file the `accept` list does not name appears in the input.

### Likely Cause

`accept` only filters the picker, and some platforms let the user switch the filter off. Drops and pastes on a `FileFieldTarget` are checked, choices in the picker are not.

### How To Verify

- Pick "All files" in the picker of the system and choose another type.

### Fix

- Check the type and the size in `onChangeFiles` and block the submit with `setCustomValidity` on the input.

## The Form Submits No Files

### Symptom

The server or `FormData` gets no files.

### Likely Cause

The input has no `name`, the field is disabled, or the form posts without `encType='multipart/form-data'`.

### How To Verify

- Read `new FormData(form).getAll(name)` in the submit handler.

### Fix

- Give `FileFieldInput` a `name`, and set `method='post'` and `encType='multipart/form-data'` on a form that posts to a server.
