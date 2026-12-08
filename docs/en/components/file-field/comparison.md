# FileField Comparison

## Quick Decision Rule

Use `FileField` when the user gives files from their device, one or many, by the picker, or by a drop or a paste with a [FileTarget](../file-target/) inside it. It is the native file input with parts you style: it only picks the files. A form submits them, or your code takes them into its state and uploads them. For text, links or values typed by the user use [TextField](../text-field/); for a picture the user picks from a set you offer use [Radio](../radio/) or [CheckboxCard](../checkbox-card/).

## `FileField` vs a plain `<input type="file">`

Use `FileField` when:

- the control should look like the fields and buttons of the product, in its language
- the user should clear the choice, or drop and paste files on a large area

Use a plain file input when:

- the look of the browser is fine

Main trade-off: the native control shows its button and the names in the words of the browser, while `FileField` keeps the same input and lets you compose the trigger, the value and the clear button, with a FileTarget around them.

## A Field vs A Drop Area

Use the field look, inside a `TextField`, when:

- the file is one field of a form among others

Use a [FileTarget](../file-target/) with the trigger inside it when:

- files are the main task of the screen, or come in batches

Main trade-off: a field is compact and lines up with the form; a drop area takes room but saves a trip through the picker.

## Files Of A Form vs Attachments In State

Use the files of a form when:

- the files go with the submit and the user changes them by choosing again or clearing

Use attachments in state when:

- each file uploads at once, with its own progress, error and remove button

Main trade-off: the input keeps the files of a form and handles `required` and reset; attachments in state can be removed one by one, each shown as an [Attachment](../attachment/), but your code uploads, checks and clears them.

## Choose This Component When

- A form asks for documents, receipts or photos
- A profile asks for a picture
- A message or a comment takes attachments
- A screen takes a batch of files by drag and drop

## Do Not Choose This Component When

- The user picks from images you already have: use [Radio](../radio/) or [CheckboxCard](../checkbox-card/)
- The value is a link to a file online: use [TextField](../text-field/) with `type='url'`
