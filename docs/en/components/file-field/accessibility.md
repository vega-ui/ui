# FileField Accessibility

## Labeling

- The text of `FileFieldTrigger` names the input inside it, like "Choose file". A `Label` with `htmlFor` on the input adds its own text before it, like "Resume Choose file"; keep both short.
- A square trigger with an icon alone has no text: name the input with `aria-label`.
- Name `FileFieldClear` with `aria-label`, like "Clear resume". The components never set a label themselves.
- `FileFieldValue` is plain text: the input itself already announces the files it holds.
- In a list of your own, name each remove button after its file, like "Remove report.pdf".

## Keyboard Behavior

| Key | Action |
| --- | --- |
| <kbd>Tab</kbd> | Moves the focus to the input in the trigger, then to `FileFieldClear` while it is shown. |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | On the input, opens the picker of the browser. |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | On `FileFieldClear`, empties the input and moves the focus to it. |

## Focus Behavior

- The input is the one Tab stop of the trigger; the trigger draws its focus ring with `:has(:focus-visible)`. Inside a `TextField` the field skips its own focus ring for a file input, so only the trigger shows it.
- A `FileFieldTarget`, like any [FileTarget](../file-target/), takes no focus of its own: the trigger inside it is the keyboard path to the picker. A paste reaches it while the focus is inside it, on the trigger for example.
- `FileFieldClear` hides itself once the input is empty, so it moves the focus to the input.
- A form that blocks the submit of a required field focuses the input, inside the visible trigger, and the browser shows its message there.
- When a remove button of a list of your own takes away the row it sits in, move the focus yourself, for example to the input, as the chat example does.
- Safari skips file inputs and buttons with Tab by default, like any native file input: its users reach them with Option+Tab, or turn on "Press Tab to highlight each item".

## Screen Reader Semantics

- The input is announced as a file upload button with its name, and with the files it holds, like any native file input.
- `FileFieldClear` is a button with the name you give it.
- A `FileFieldTarget` has no role. Its dragged-over and rejecting looks are visual only: announce the rejected files in text, like a `HelperText` with `aria-live`.

## Form Semantics

- `name` on the input submits the files with its form; `required`, `:user-invalid` and `setCustomValidity` work as on a native file input.
- A form reset empties the input, and `onChangeFiles` reports `[]`.
- `disabled` on `FileField` disables the input, so its files are not submitted, and a `FileFieldTarget` takes no drop or paste.

## Accessibility Risks

- A `FileFieldTarget` with no trigger: keyboard and screen reader users cannot choose files.
- A clear button or remove buttons without names, or with one shared name like "Remove".
- A square trigger without `aria-label` on the input: the input has no name.
- An error shown only in color: put the message in text, like a `HelperText` linked with `aria-describedby`.
- Hiding the input yourself with `display: none`: it leaves the Tab order and the accessibility tree.
