import type { AnchorHTMLAttributes, MouseEvent, RefObject } from 'react';
import { useStore, type Route } from '../context';
import { hashOf } from '../hooks/useHashRoute';

interface AppLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  to: Route
  morphRef?: RefObject<HTMLElement | null>
}

export function AppLink({ to, morphRef, onClick, ...props }: AppLinkProps) {
  const { navigate } = useStore();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(to, morphRef?.current);
  };

  return <a href={hashOf(to)} onClick={handleClick} {...props} />;
}
