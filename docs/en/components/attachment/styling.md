# Attachment Styling

## Overview

`Attachment` is a filled row with the radius and fills of the other surfaces of the library. `AttachmentThumbnail` is a square with a smaller radius, a secondary fill behind an icon and a hairline over an image.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--attachment-thumbnail-size` | `AttachmentThumbnail` | Width and height of the thumbnail. |
| `--icon-size` | `AttachmentThumbnail` | Size of an `Icon` inside the thumbnail without its own `size`: a third of the thumbnail, like in a square `Button`. |
| `--attachment-thumbnail-image` | `AttachmentThumbnail` | The image, set by the part from `file` or `src` as `url(…)`. Read it, do not set it. |

## Part-Level Variables

- `Attachment`: row layout, padding, gap, radius and fill; hover and pressed fills as a link or a button; error outline with `aria-invalid='true'`.
- `AttachmentThumbnail`: size, radius and fill; `data-image` while it draws an image.

## State And Variant Interaction

- A row rendered as a link or a button with `asChild` takes `--fills-tertiary-hover` on hover, `--fills-tertiary-active` while pressed and the focus ring of a `Button`.
- `aria-invalid='true'` on the row draws an inset outline in `--color-error`.
- `aria-busy` changes nothing in the look; the `Progress` you render shows it.
- `data-image` on the thumbnail switches it from the icon fill to the image with a hairline.

## Examples

The class of the example: an image preview with a remove button over it.

<!-- example: attachment/examples.css -->
```css
.attachmentPreview {
  position: relative;
  padding: 0;
  background-color: transparent;
}

.attachmentPreview .attachmentPreviewImage {
  --attachment-thumbnail-size: var(--spacing-44);

  width: auto;
  aspect-ratio: 4 / 3;
  border-radius: inherit;
}

.attachmentPreview .attachmentPreviewRemove {
  --button-height: 24px;
  --button-br-ratio: 0.5;
  --button-color: var(--color-white);
  --button-color-hover: var(--color-white);
  --button-color-active: var(--color-white);
  --button-background-color: color-mix(in oklch, var(--color-black) 55%, transparent);
  --button-background-color-hover: color-mix(in oklch, var(--color-black) 70%, transparent);
  --button-background-color-active: color-mix(in oklch, var(--color-black) 80%, transparent);

  position: absolute;
  inset-block-start: var(--spacing-3);
  inset-inline-end: var(--spacing-3);
}
```
<!-- /example -->

<!-- example: attachment/styling-examples.css -->
```css
.largeThumbnail {
  --attachment-thumbnail-size: var(--spacing-28);
}

.squareThumbnail {
  border-radius: var(--radius-1);
}
```
<!-- /example -->

## Do Not Override

- Do not set `--attachment-thumbnail-image` yourself; pass `file` or `src`.
- Do not let the row wrap: the name shrinks with an ellipsis and the actions keep their place.
- Do not mark a failed upload with color alone; keep the error text.
