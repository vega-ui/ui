# Attachment Troubleshooting

## The Name Pushes The Buttons Out

### Symptom

A long file name widens the row or wraps, and the buttons move out of place.

### Likely Cause

The container of the name has the default `min-width: auto`, so it cannot shrink below the text.

### How To Verify

Inspect the container next to the thumbnail: it has no `min-width: 0`, or the name has no `overflow: hidden`.

### Fix

Give the container `min-width: 0` and `flex: 1`, and the name `overflow: hidden`, `text-overflow: ellipsis` and `white-space: nowrap`.

## The Thumbnail Shows The Icon For An Image

### Symptom

An image file shows the icon of its kind.

### Likely Cause

The image has not loaded or the browser cannot decode it, as with HEIC files in most browsers, the `src` is not found, or the `file` has no `image/` type, as with files built without a type.

### How To Verify

Check `data-status` on `AttachmentImage`: `error` means the image failed; log `file.type` when it stays without `src`.

### Fix

Give built files their type, such as `new File([data], name, { type: 'image/png' })`, or pass a server thumbnail in a format the browser decodes as `src`.

## The Image Of A Removed File Stays In Memory

### Symptom

Memory grows while the user adds and removes many images.

### Likely Cause

An object URL was created for the file outside `AttachmentImage` and never revoked.

### How To Verify

Search the code for `URL.createObjectURL` calls without `URL.revokeObjectURL`.

### Fix

Pass the file to `AttachmentImage`, or create the URL with `useObjectUrl` from `@vega-ui/hooks`, which revokes it.
