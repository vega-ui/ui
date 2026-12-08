'use client';

import { FC, HTMLAttributes, Ref } from 'react';
import { csx } from '@vega-ui/utils';
import style from './style.module.css';

export interface AttachmentThumbnailProps extends HTMLAttributes<HTMLSpanElement> {
  /**
   * Ref forwarded to the thumbnail element.
   */
  ref?: Ref<HTMLSpanElement>
}

/**
 * AttachmentThumbnail is the square thumbnail of an Attachment. It shows its
 * children, such as an icon of the kind of the file, and an AttachmentImage
 * inside it covers them once the image loads.
 */
export const AttachmentThumbnail: FC<AttachmentThumbnailProps> = ({ className, ref, ...props }) => (
  <span ref={ref} className={csx(style.thumbnail, className)} {...props} />
)
