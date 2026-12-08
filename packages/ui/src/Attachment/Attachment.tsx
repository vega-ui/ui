import { FC, HTMLAttributes, Ref } from 'react';
import { csx } from '@vega-ui/utils';
import { Slot } from '../Slot';
import style from './style.module.css';

export interface AttachmentProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Makes its only child the attachment instead of a `div`, like an `li` in
   * a list of attachments or an `a` that downloads the file.
   */
  asChild?: boolean

  /**
   * Ref forwarded to the attachment element.
   */
  ref?: Ref<HTMLDivElement>
}

/**
 * Attachment shows one file in a row: an AttachmentThumbnail, the name and the
 * details of the file, and the actions on it. It works the same for a file
 * the user has just chosen and for one stored on a server.
 *
 * It holds no state: show an upload with `aria-busy` and a Progress inside,
 * a failed one with `aria-invalid` and its error, and remove or retry it
 * with Buttons.
 */
export const Attachment: FC<AttachmentProps> = ({ asChild, className, ref, children, ...props }) => {
  const Element = asChild ? Slot : 'div'

  return <Element ref={ref} className={csx(style.attachment, className)} {...props}>{children}</Element>
}
