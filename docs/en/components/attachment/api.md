# Attachment API

## Root API

<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | — | No | Makes its only child the attachment instead of a `div`, like an `li` in a list of attachments or an `a` that downloads the file. |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref forwarded to the attachment element. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts API

### `AttachmentThumbnail`

<!-- AUTO-GENERATED:PART_API:AttachmentThumbnail:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `file` | `Blob \| null` | — | No | The file to show. An image is drawn from an object URL, revoked when the file changes or the thumbnail unmounts; any other file shows the children. |
| `src` | `string` | — | No | URL of an image of a file stored on a server, such as its thumbnail. It takes the place of `file`. |
| `ref` | `Ref<HTMLSpanElement>` | — | No | Ref forwarded to the thumbnail element. |

Also accepts all `<span>` attributes.
<!-- AUTO-GENERATED:PART_API:AttachmentThumbnail:end -->

## Hooks

- `useObjectUrl(blob)` from `@vega-ui/hooks` returns an object URL of a file or a blob after the first render and revokes it when the blob changes or the component unmounts. `AttachmentThumbnail` uses it; call it yourself to show the same file elsewhere, such as in a dialog.

## Types

- `AttachmentProps`
- `AttachmentThumbnailProps`

## State Model

- Neither part holds state. The thumbnail derives its image from `file` or `src` on every render.
- `AttachmentThumbnail` sets `data-image` while it draws an image and hides its children then.
- Upload progress, failure, removal and retry live in your state; the row shows them through `aria-busy`, `aria-invalid` and your content.

## Integration Notes

- File size: `formatFileSize(bytes, locale)` from `@vega-ui/i18n`.
- Progress: `Progress` with `aria-label`.
- Files from the user: `FileField` `onChangeFiles` and `FileTarget` `onAcceptFiles`.
