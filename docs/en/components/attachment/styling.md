# Attachment Styling

## Overview

`Attachment` is a filled row with the radius and fills of the other surfaces of the library. `AttachmentThumbnail` is a square with a smaller radius and a secondary fill behind an icon; `AttachmentImage` covers it with a hairline once the image loads.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--attachment-thumbnail-size` | `AttachmentThumbnail` | Width and height of the thumbnail. |
| `--icon-size` | `AttachmentThumbnail` | Size of an `Icon` inside the thumbnail without its own `size`: a third of the thumbnail, like in a square `Button`. |

## Part-Level Variables

- `Attachment`: row layout, padding, gap, radius and fill; hover and pressed fills as a link or a button; error outline with `aria-invalid='true'`.
- `AttachmentThumbnail`: size, radius and fill; positioned, so an overlay such as a play glyph can sit over the image.
- `AttachmentImage`: covers the thumbnail with `object-fit: cover` and a hairline; `data-status` is `initial`, `loaded` or `error`.

## State And Variant Interaction

- A row rendered as a link or a button with `asChild` takes `--fills-tertiary-strong` on hover, `--fills-tertiary-stronger` while pressed and the focus ring of a `Button`.
- `aria-invalid='true'` on the row draws an inset outline in `--color-error`.
- `aria-busy` changes nothing in the look; the `Progress` you render shows it.
- `data-status='loaded'` on `AttachmentImage` shows the image over the fill and the icon of the thumbnail; with `initial` and `error` the image is hidden and the icon stays. A transparent image shows them through.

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
  --button-size: 24px;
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

- Do not show `AttachmentImage` before `data-status='loaded'`: a slow or broken image would cover the icon with nothing.
- Do not let the row wrap: the name shrinks with an ellipsis and the actions keep their place.
- Do not mark a failed upload with color alone; keep the error text.
