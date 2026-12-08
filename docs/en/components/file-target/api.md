# FileTarget API

## Root Props

<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `accept` | `string` | — | No | File types the target accepts, like the `accept` of a native file input: extensions such as `.pdf`, types such as `image/png` and groups such as `image/*`, separated by commas. While files are dragged only their types are known, so extensions are checked on the drop. Inside a FileField it defaults to the `accept` of its FileFieldInput. |
| `multiple` | `boolean` | — | No | Accepts several files at once; without it a drop or a paste of several files is rejected whole, like a native file input without `multiple`. Inside a FileField it defaults to the `multiple` of its FileFieldInput. |
| `disabled` | `boolean` | — | No | Stops taking files: a drag passes over the target, and a paste inside it pastes as usual. Inside a FileField it follows the `disabled` of the field. |
| `onAcceptFiles` | `(files: readonly File[]) => void` | — | No | Called with the files dropped or pasted on the target that it accepts. |
| `onRejectFiles` | `(files: readonly File[]) => void` | — | No | Called with the files dropped or pasted on the target that it does not accept: those `accept` does not match, or all of them when it takes one file and several came. |
| `asChild` | `boolean` | — | No | Makes its only child the target instead of a `div`. |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref forwarded to the target element. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Types

- `FileTargetProps`: the props of `<div>` with the props above

## State Model

- The target holds no files. It sorts each drop and each paste of files: the files `accept` matches go to `onAcceptFiles`, the rest to `onRejectFiles`. Without `multiple`, several files go to `onRejectFiles` whole. An empty `accept` takes every file.
- While files are dragged over it, the target is `data-dragging` when it can take some of them and `data-rejecting` when it can take none, judged by their MIME types and their count. The pointer then shows a copy or a forbidden drop, and the browser drops only on a target that takes the files. Leaving the target or dropping clears both marks.
- A paste reaches the target from the element in focus inside it. It is taken, and its default action stopped, only when the clipboard holds files; a paste of text goes on as usual.
- Inside a `FileField`, `accept`, `multiple` and `disabled` default to those of the field and its input, and the files the target takes replace the files of the input, with `input` and `change` events, so `onChangeFiles` of the field reports them as well.
- `disabled` lets drags pass over the target, without marks, so a drop there is up to the page, and lets a paste go on as usual.

## Integration Notes

- Keep a [FileField](../file-field/) with a trigger next to every target, so the files can be chosen without dragging.
- A drop outside every target makes the browser open the file in the tab. Make the target as large as the place users aim at, like the whole chat window.
- `onAcceptFiles` runs for drops and pastes, not for the picker: outside a `FileField`, call the same function from `onChangeFiles` of the field next to the target, as the chat example does.
- Show the files you take with [Attachment](../attachment/) and their sizes with `formatFileSize(bytes, locale)` of `@vega-ui/i18n`.
