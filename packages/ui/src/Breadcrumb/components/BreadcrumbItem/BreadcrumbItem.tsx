import { FC, HTMLAttributes, Ref } from 'react';
import style from './style.module.css'
import { csx } from '@vega-ui/utils';

export interface BreadcrumbItemProps extends HTMLAttributes<HTMLLIElement> {
  /**
   * Ref forwarded to the underlying `<li>` element.
   */
  ref?: Ref<HTMLLIElement>
}

/** The BreadcrumbItem component renders one `<li>` of the breadcrumb list, around a link or a menu of hidden levels */
export const BreadcrumbItem: FC<BreadcrumbItemProps> = ({ className, ...props }) => {
  return <li className={csx(style.breadcrumbItem, className)} {...props} />
}
