import { FC, HTMLAttributes, Ref } from 'react';
import style from './style.module.css'
import { csx } from '@vega-ui/utils';
import { BreadcrumbSize } from './types';

export interface BreadcrumbProps extends HTMLAttributes<HTMLElement> {
  /**
   * Ref forwarded to the underlying `<nav>` element.
   */
  ref?: Ref<HTMLElement>

  /**
   * Text size of the links and separators inside.
   */
  size?: BreadcrumbSize
}

/** Breadcrumb is a `<nav>` landmark with links to the parent pages of the current one, from the top of the hierarchy down. Name it with `aria-label` */
export const Breadcrumb: FC<BreadcrumbProps> = ({ className, size = 'md', ...props }) => {
  return <nav className={csx(style.breadcrumb, className)} data-size={size} {...props} />
}
