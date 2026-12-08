'use client';

import { CSSProperties, FC, HTMLAttributes, Ref } from 'react';
import { useObjectUrl } from '@vega-ui/hooks';
import { csx } from '@vega-ui/utils';
import style from './style.module.css';

export interface AttachmentThumbnailProps extends HTMLAttributes<HTMLSpanElement> {
  /**
   * The file to show. An image is drawn from an object URL, revoked when
   * the file changes or the thumbnail unmounts; any other file shows the
   * children.
   */
  file?: Blob | null

  /**
   * URL of an image of a file stored on a server, such as its thumbnail.
   * It takes the place of `file`.
   */
  src?: string

  /**
   * Ref forwarded to the thumbnail element.
   */
  ref?: Ref<HTMLSpanElement>
}

/**
 * AttachmentThumbnail is the square thumbnail of an Attachment. It draws the
 * image of `file` or `src` as its background, so it stays one element and
 * needs no `alt`: the name of the file is next to it. Until an image is
 * there, and for a file that is not an image, it shows its children, such
 * as an icon of the kind of the file.
 */
export const AttachmentThumbnail: FC<AttachmentThumbnailProps> = ({ file, src, className, style: cssStyle, ref, children, ...props }) => {
  const imageFile = file?.type.startsWith('image/') ? file : undefined
  const objectUrl = useObjectUrl(imageFile)
  const image = src ?? objectUrl
  const imageStyle = image === undefined ? undefined : { '--attachment-thumbnail-image': `url(${JSON.stringify(image)})` } as CSSProperties

  return (
    <span ref={ref} data-image={image === undefined ? undefined : true} className={csx(style.thumbnail, className)} style={{ ...imageStyle, ...cssStyle }} {...props}>
      {image === undefined ? children : null}
    </span>
  )
}
