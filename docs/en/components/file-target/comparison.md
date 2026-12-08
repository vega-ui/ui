# FileTarget Comparison

## Quick Decision Rule

Use `FileTarget` when files can also be dropped or pasted where the user already works: on a chat, a message, an avatar or an area of a form. It only adds dropping and pasting; the files are still chosen with a [FileField](../file-field/), which every target keeps next to it. To show the files once they are taken, use [Attachment](../attachment/).

## `FileTarget` vs `FileField` Alone

Use `FileTarget` when:

- files come often or in batches, from the desktop or from another app
- screenshots are pasted, like in a support request or a chat

Use a `FileField` alone when:

- a form asks for one document now and then; the picker is enough

Main trade-off: a target saves a trip through the picker for pointer users, at the cost of room on the screen for an area, or of a hint over the content.

## `FileFieldTarget` vs `FileTarget`

Use [FileFieldTarget](../file-field/api.md#filefieldtarget) inside a `FileField` when:

- the files belong to a form and go with its submit

Use `FileTarget` when:

- each file uploads at once and lives in your state, like the attachments of a message

Main trade-off: with `FileFieldTarget` the input keeps the files and handles `required` and reset, and a new drop replaces them; with `FileTarget` your state adds the files one drop after another and your code uploads them.

## A Dedicated Area vs The Content Itself

Use a dedicated area, with a dashed border, when:

- files are the main task of a form, and the area says what it takes

Make the content the target, through `asChild`, when:

- files go with what the user is doing, like a message in a chat, and a hint can show while they drag

Main trade-off: an area is easy to find but takes room; the content takes no room but needs the hint and a trigger in sight.

## Choose This Component When

- A chat or a comment takes dropped and pasted files
- A profile or a product takes an image dropped on its preview
- A form takes a batch of documents or photos
- A support request takes pasted screenshots

## Do Not Choose This Component When

- The user cannot choose files any other way: add a `FileField` first
- Files are not involved, like text dragged between lists
- A paste should always paste text, like in a code editor
