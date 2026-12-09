'use client';

import { FC } from 'react';
import { Link, LinkProps } from '../../../Link';
import style from './style.module.css'
import { csx } from '@vega-ui/utils';

export interface BreadcrumbLinkProps extends LinkProps {
  /**
   * Marks the link as the current page with `aria-current='page'` and keeps it without an underline on hover.
   */
  current?: boolean
}

/** The BreadcrumbLink component renders a `Link` to a page of the trail, or with `asChild` a router link */
export const BreadcrumbLink: FC<BreadcrumbLinkProps> = ({ className, current, ...props }) => {
  return (
    <Link
      aria-current={current ? 'page' : undefined}
      className={csx(style.breadcrumbLink, className)}
      {...props}
    />
  )
}
