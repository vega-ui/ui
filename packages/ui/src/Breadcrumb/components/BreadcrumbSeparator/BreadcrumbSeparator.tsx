import { FC, HTMLAttributes, ReactNode, Ref } from 'react';
import style from './style.module.css'
import { csx } from '@vega-ui/utils';

export interface BreadcrumbSeparatorProps extends HTMLAttributes<HTMLLIElement> {
  /**
   * Ref forwarded to the underlying `<li>` element.
   */
  ref?: Ref<HTMLLIElement>

  /**
   * The glyph between two items, for example a chevron icon or `/`.
   */
  children: ReactNode
}

/** The BreadcrumbSeparator component renders an `<li>` hidden from assistive technologies between two items, around the glyph it gets */
export const BreadcrumbSeparator: FC<BreadcrumbSeparatorProps> = ({ className, ...props }) => {
  return <li aria-hidden className={csx(style.breadcrumbSeparator, className)} {...props} />
}
