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
| `ref` | `Ref<HTMLSpanElement>` | — | No | Ref forwarded to the thumbnail element. |

Also accepts all `<span>` attributes.
<!-- AUTO-GENERATED:PART_API:AttachmentThumbnail:end -->

### `AttachmentImage`

<!-- AUTO-GENERATED:PART_API:AttachmentImage:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `file` | `Blob \| null` | — | No | The file to show. An image file is drawn from an object URL, revoked when the file changes or the image unmounts; any other file draws nothing. |
| `src` | `string` | — | No | URL of an image of a file stored on a server, such as its thumbnail. It takes the place of `file`. |
| `ref` | `Ref<HTMLImageElement>` | — | No | Ref forwarded to the native `<img>` element. |

Also accepts all `<img>` attributes.
<!-- AUTO-GENERATED:PART_API:AttachmentImage:end -->

## Hooks

- `useObjectUrl(blob)` from `@vega-ui/hooks` returns an object URL of a file or a blob after the first render and revokes it when the blob changes or the component unmounts. `AttachmentImage` uses it; call it yourself to show the same file elsewhere, such as in a dialog.

## Types

- `AttachmentProps`
- `AttachmentThumbnailProps`
- `AttachmentImageProps`

## State Model

- `Attachment` and `AttachmentThumbnail` hold no state.
- `AttachmentImage` follows the loading of its image: `data-status` is `initial` until it loads, then `loaded`, or `error` when it fails. A new `file` or `src` starts again from `initial`.
- Upload progress, failure, removal and retry live in your state; the row shows them through `aria-busy`, `aria-invalid` and your content.

## Integration Notes

- File size: `formatFileSize(bytes, locale)` from `@vega-ui/i18n`.
- Progress: `Progress` with `aria-label`.
- Files from the user: `FileField` `onChangeFiles` and `FileTarget` `onAcceptFiles`.
