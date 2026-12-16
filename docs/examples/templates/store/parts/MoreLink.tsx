import type { ReactNode, RefObject } from 'react';
import { Icon, Link } from '@vega-ui/react';
import { ChevronRightIcon } from '@vega-ui/icons';
import type { Route } from '../context';
import { AppLink } from './AppLink';

interface MoreLinkProps {
  to: Route
  morphRef?: RefObject<HTMLElement | null>
  className?: string
  'aria-label'?: string
  children: ReactNode
}

export function MoreLink({ to, morphRef, className, children, ...props }: MoreLinkProps) {
  return (
    <Link asChild className={`storeMore ${className ?? ''}`}>
      <AppLink to={to} morphRef={morphRef} {...props}>
        {children}
        <Icon className='storeDirectional' width='0.5em' height='1em' aria-hidden><ChevronRightIcon viewBox='6 0 12 24' strokeWidth={2.5} /></Icon>
      </AppLink>
    </Link>
  );
}
