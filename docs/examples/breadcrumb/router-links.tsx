import { ChevronRightIcon } from '@vega-ui/icons';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  Icon,
  Text,
} from '@vega-ui/react';
import { type AnchorHTMLAttributes, Fragment, type MouseEvent, useState } from 'react';
import './examples.css';

interface RouterLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string
  onNavigate(to: string): void
}

function RouterLink({ to, onNavigate, onClick, ...props }: RouterLinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    event.preventDefault();
    onNavigate(to);
  };

  return <a href={to} onClick={handleClick} {...props} />;
}

const routes = [
  { to: '/workspace', label: 'Workspace' },
  { to: '/workspace/projects', label: 'Projects' },
  { to: '/workspace/projects/spring-release', label: 'Spring release' },
  { to: '/workspace/projects/spring-release/tasks', label: 'Tasks' },
];

export const layout = 'wide';

export default function RouterLinks() {
  const [pathname, setPathname] = useState('/workspace/projects/spring-release/tasks');
  const trail = routes.filter((route) => pathname.startsWith(route.to));

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: 560 }}>
      <Breadcrumb aria-label='Breadcrumb' size='sm'>
        <BreadcrumbList>
          {trail.map((route, index) => (
            <Fragment key={route.to}>
              {index > 0 && (
                <BreadcrumbSeparator>
                  <Icon className='directionalIcon' width='0.5em' height='1em'><ChevronRightIcon viewBox='6 0 12 24' /></Icon>
                </BreadcrumbSeparator>
              )}
              <BreadcrumbItem>
                <BreadcrumbLink asChild current={route.to === pathname}>
                  <RouterLink to={route.to} onNavigate={setPathname}>{route.label}</RouterLink>
                </BreadcrumbLink>
              </BreadcrumbItem>
            </Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Current route: {pathname}</Text>
    </div>
  );
}
