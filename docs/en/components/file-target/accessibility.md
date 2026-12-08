# FileTarget Accessibility

## Responsibilities

- `FileTarget` adds dropping and pasting on top of the way to choose files, never in place of it. The keyboard, screen reader and touch path is the `FileFieldTrigger` inside it or next to it.
- The marks `data-dragging` and `data-rejecting` are visual only; announce the files you take or reject in text.

## Labeling

- The target has no role and no name. Name the trigger, and say in visible text that files can also be dropped or pasted, like "Drop or paste images here, or Browse".
- A landmark you make the target through `asChild`, like a `section` of a chat, keeps its own name with `aria-label`.

## Keyboard Behavior

| Key | Action |
| --- | --- |
| <kbd>Ctrl</kbd> / <kbd>Cmd</kbd> + <kbd>V</kbd> | With the focus inside the target, pastes the files of the clipboard into it. A paste of text goes on as usual. |

The target has no keys of its own and takes no focus. The keyboard path to the picker is the `FileFieldTrigger`.

## Focus Behavior

- The target does not move the focus. After a drop or a paste the focus stays where it was.
- A paste needs the focus inside the target: a text field, the trigger, or the target itself with a `tabIndex` of yours.
- When the files you take add elements, like a list of attachments, keep the focus where the user is typing; when a remove button takes its own row away, move the focus yourself, as the chat example does.

## Screen Reader Semantics

- The target is not announced. The trigger is announced as a file upload button, and the input of a `FileField` announces the files it holds.
- Announce rejected files in text with `aria-live`, like the `HelperText` of the error example, and taken files by the list or the value that shows them.

## Accessibility Risks

- A target without a trigger: dragging needs a pointer and a file manager, so many users cannot give files.
- A rejection shown only by a red border or by the pointer.
- A hint over the target that hides the trigger or is read out: give it `aria-hidden`.
- A paste that takes files where the user expects to paste text: keep the target around the places where pasted files make sense.
