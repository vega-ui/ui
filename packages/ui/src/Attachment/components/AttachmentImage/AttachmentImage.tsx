'use client';

import { FC, ImgHTMLAttributes, Ref } from 'react';
import { useMergeRefs, useObjectUrl } from '@vega-ui/hooks';
import { csx } from '@vega-ui/utils';
import { avatarImageWidget } from '@vega-ui/widgets/avatar';
import { useOutput, useWidget, widgetEnvironment } from '../../../internals/widget';
import style from './style.module.css';

export interface AttachmentImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  /**
   * The file to show. An image file is drawn from an object URL, revoked
   * when the file changes or the image unmounts; any other file draws nothing.
   */
  file?: Blob | null

  /**
   * URL of an image of a file stored on a server, such as its thumbnail.
   * It takes the place of `file`.
   */
  src?: string

  /**
   * Ref forwarded to the native `<img>` element.
   */
  ref?: Ref<HTMLImageElement>
}

/**
 * AttachmentImage is the image of a file inside an AttachmentThumbnail. It
 * stays hidden until the image loads and after it fails, so the children of
 * the thumbnail, such as an icon of the kind of the file, show until then.
 * Pass `alt`: usually empty, as the name of the file is next to it.
 */
export const AttachmentImage: FC<AttachmentImageProps> = ({ file, src, ref, className, ...props }) => {
  const imageFile = file?.type.startsWith('image/') ? file : undefined
  const objectUrl = useObjectUrl(imageFile)
  const handle = useWidget(avatarImageWidget, { src: src ?? objectUrl, fallbackSrc: undefined }, widgetEnvironment)
  const attrs = useOutput(handle, avatarImageWidget.output.root)
  const mergedRef = useMergeRefs([handle.root, ref])

  return <img ref={mergedRef} className={csx(style.image, className)} {...handle.listen(attrs, props)} />
}
