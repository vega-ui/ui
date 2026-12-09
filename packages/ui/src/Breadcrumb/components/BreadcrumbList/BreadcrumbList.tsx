import { FC, HTMLAttributes, Ref } from 'react';
import style from './style.module.css'
import { csx } from '@vega-ui/utils';

export interface BreadcrumbListProps extends HTMLAttributes<HTMLOListElement> {
  /**
   * Ref forwarded to the underlying `<ol>` element.
   */
  ref?: Ref<HTMLOListElement>
}

/** The BreadcrumbList component renders the `<ol>` that lays out the breadcrumb items in a row and shortens long names with an ellipsis when they do not fit */
export const BreadcrumbList: FC<BreadcrumbListProps> = ({ className, ...props }) => {
  return <ol className={csx(style.breadcrumbList, className)} {...props} />
}
