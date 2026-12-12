# Attachment

## Doc Profile

`compound`

## Summary

`Attachment` shows one file in a row: a square `AttachmentThumbnail`, then the name and the details you render, then the actions on the file. It works the same for a file the user has just chosen and for a file stored on a server.

It holds no state and draws no strings or icons of its own. An upload in progress, a failed upload, removal, retry and download are your markup: `aria-busy` with a `Progress`, `aria-invalid` with an error text, `Button`s, and `asChild` on a link. Use it next to a [FileField](../file-field/) or a [FileTarget](../file-target/), which give you the files.

## Imports

```tsx
import {
  Attachment,
  AttachmentImage,
  AttachmentThumbnail,
  type AttachmentImageProps,
  type AttachmentProps,
  type AttachmentThumbnailProps,
} from '@vega-ui/react';
```

## Exported Types

- `AttachmentProps`
- `AttachmentThumbnailProps`
- `AttachmentImageProps`

## Minimal Composition

<!-- example: attachment/minimal-composition.tsx -->
```tsx
import { Attachment, AttachmentThumbnail, Icon, Text } from '@vega-ui/react';
import { FileTextIcon } from '@vega-ui/icons';

export default function MinimalComposition() {
  return (
    <Attachment style={{ width: '100%', maxWidth: 320 }}>
      <AttachmentThumbnail><Icon><FileTextIcon /></Icon></AttachmentThumbnail>
      <div style={{ display: 'grid', minWidth: 0 }}>
        <Text textStyle='body-sm'>contract.pdf</Text>
        <Text textStyle='caption' style={{ color: 'var(--label-secondary)' }}>184 kB</Text>
      </div>
    </Attachment>
  );
}
```
<!-- /example -->

## Your Own Component

The minimal composition above shows the parts in place. In an app, compose them once in a file of your own, with your icon set and your size format, and import that component everywhere. `MyAttachment` takes the `name` and `size` of the file, previews `file` or `src`, cuts a long name at the end with the full name in `title`, and puts `actions` after the details. See [Component recipes](../../recipes.md).

<!-- example: attachment/recipe.tsx -->
```tsx
import {
  Attachment,
  AttachmentImage,
  AttachmentThumbnail,
  Button,
  Icon,
  Text,
  type AttachmentProps,
} from '@vega-ui/react';
import { FileTextIcon, XIcon } from '@vega-ui/icons';
import { formatFileSize } from '@vega-ui/i18n';
import { CSSProperties, ReactNode } from 'react';

const smallButton = { '--button-height': '24px', '--button-br-ratio': 0.5 } as CSSProperties;

interface MyAttachmentProps extends AttachmentProps {
  name: string
  size: number
  file?: Blob
  src?: string
  actions?: ReactNode
}

export function MyAttachment({ name, size, file, src, actions, ...props }: MyAttachmentProps) {
  return (
    <Attachment {...props}>
      <AttachmentThumbnail><AttachmentImage file={file} src={src} alt='' /><Icon><FileTextIcon /></Icon></AttachmentThumbnail>
      <div style={{ display: 'grid', flex: 1, minWidth: 0 }}>
        <Text textStyle='body-sm' title={name} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</Text>
        <Text textStyle='caption' style={{ color: 'var(--label-secondary)' }}>{formatFileSize(size, 'en-US')}</Text>
      </div>
      {actions}
    </Attachment>
  );
}

const cover = 'https://images.unsplash.com/photo-1635776062360-af423602aff3?w=88&h=88&fit=crop&auto=format';

export default function Recipe() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)', width: '100%', maxWidth: 320 }}>
      <MyAttachment name='abstract-gradient.jpg' size={1_240_000} src={cover} />
      <MyAttachment
        name='quarterly-report-final-version.pdf'
        size={184_000}
        actions={(
          <Button square size='sm' variant='secondary' appearance='ghost' style={smallButton} aria-label='Remove quarterly-report-final-version.pdf'>
            <Icon size='sm' strokeWidth={2.5}><XIcon /></Icon>
          </Button>
        )}
      />
    </div>
  );
}
```
<!-- /example -->

## Required Parts

- `Attachment`: the row of one file

## Optional Parts

- `AttachmentThumbnail`: the square thumbnail with your icon
- `AttachmentImage`: the image of the file in the thumbnail

## Composition Order

1. `Attachment`
2. `AttachmentThumbnail` with an `AttachmentImage` and your icon
3. The name and details, your `Text`
4. Actions, your `Button`s

## Variants

- Thumbnail: `AttachmentImage` of `file` or of `src` over your icon, or your icon alone
- Element: `div` by default, `li` in a list or `a` that downloads the file with `asChild`
- States, all yours: done, uploading with `aria-busy`, failed with `aria-invalid`

## Related Docs

- [Anatomy](./anatomy.md)
- [Examples](./examples.md)
- [Patterns](./patterns.md)
- [API](./api.md)
- [Styling](./styling.md)
- [Accessibility](./accessibility.md)
- [Comparison](./comparison.md)
- [Troubleshooting](./troubleshooting.md)

## Edge Cases

- A long name needs a container with `min-width: 0` around the text, `overflow: hidden`, `text-overflow: ellipsis` and `white-space: nowrap`. The library does not cut a name in the middle to keep the extension; put the full name in `title` or next to it when the extension matters.
- `AttachmentImage` draws only images the browser can decode. A PDF, a video or an archive shows your icon, and so does an image until it loads, an image that fails, such as a HEIC file in most browsers, and a `src` that is not found.
- The object URL of `file` is revoked when the file changes or the image unmounts, so do not copy it elsewhere. To show the same file in a dialog, call `useObjectUrl` from `@vega-ui/hooks` there.
- A transparent image, such as a logo in a PNG, shows the fill and the icon of the thumbnail through it, like an `AvatarImage` over its fallback.
- Several files with the same name are normal: key the rows by your own id or the index, not by the name.

## Common Mistakes

- Giving `AttachmentImage` the name of the file as `alt`. The name next to it already names the file, so pass `alt=''` and the name is not read twice.
- Showing only the progress bar while uploading. Give the `Progress` an `aria-label` with the file name and mark the row `aria-busy`.
- Removing a file from a `FileField` input through an attachment's remove button. The input keeps what the user chose; a list with removal lives in your state, see [Patterns](./patterns.md).
