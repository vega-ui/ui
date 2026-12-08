# Attachment Accessibility

## Responsibilities

`Attachment` adds no role and no label: it is a layout for content you write. The name of the file is the text you render, and the actions are your buttons with your names.

## Labeling

- The file name in the row is its label. Pass `alt=''` to `AttachmentImage`, so the image is decorative and the name is not read twice.
- Name icon buttons with the file they act on, such as `aria-label='Remove report.pdf'` and `aria-label='Retry report.pdf'`, because a list has many of them.
- Name a `Progress` with the file it uploads, such as `aria-label='Uploading report.pdf'`.
- Name the list, such as `<ul aria-label='Attachments'>`.

## Keyboard Behavior

- The row is not focusable. Its buttons are ordinary Tab stops.
- With `asChild` on a link the row is one Tab stop and Enter downloads the file.

## Focus Behavior

- When a row is removed, move the focus to a stable place, such as the next row's button or the button that adds files, so it is not lost with the removed button.

## Screen Reader Semantics

- `aria-busy` on the row tells that its content is still changing; the progress bar gives the percentage.
- `aria-invalid` on the row and the visible error text tell that an upload failed. Announce the end of an upload or a failure in a status region of your own when the user is not on that row.
- Use `li` with `asChild` inside a `ul`, so the number of files is read.

## Form Semantics

- `Attachment` is not a form control. The files are submitted by a `FileField` input, or uploaded by your code.

## Accessibility Risks

- Icon buttons with the same name in every row.
- An error shown only with the red outline.
- A progress bar without a name.
