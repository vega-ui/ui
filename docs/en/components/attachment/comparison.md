# Attachment Comparison

## Quick Decision Rule

Use `Attachment` to show a file the user chose, uploads or downloads. Use `FileField` to let the user choose files and `FileTarget` to take dropped or pasted files.

## `Attachment` vs `FileFieldValue`

Use `Attachment` when:

- each file needs its own row with a thumbnail, a size, a state or actions

Use `FileFieldValue` when:

- the names of the chosen files fit in one line inside the field, like a native file input

Main trade-off: `FileFieldValue` is the text of the input; `Attachment` is a row per file that you compose.

## `Attachment` vs `Avatar`

Use `Attachment` when:

- the thumbnail stands for a file next to its name

Use `Avatar` when:

- the image stands for a person or an entity

## Choose This Component When

- A list shows chosen, uploading or stored files.
- A file needs a thumbnail, a size or actions next to its name.

## Do Not Choose This Component When

- Only the names are needed inside a field: use `FileFieldValue`.
- The file is the main content of the page, such as an image viewer.
