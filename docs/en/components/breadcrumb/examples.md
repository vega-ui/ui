# Breadcrumb Examples

## Basic

### Basic: trail above a heading

A task list shows its place in the workspace: home, drawn as a house icon with a tooltip, projects, the project and its tasks. The trail sits above the page heading in `size='sm'`, every level is a real link, and the last one is the current page.

<!-- example: breadcrumb/trail-above-heading.tsx -->
```tsx
import { ChevronRightIcon, HouseIcon } from '@vega-ui/icons';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  Heading,
  Icon,
  Text,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@vega-ui/react';
import './examples.css';

const separator = (
  <BreadcrumbSeparator>
    <Icon className='directionalIcon' width='0.5em' height='1em'><ChevronRightIcon viewBox='6 0 12 24' /></Icon>
  </BreadcrumbSeparator>
);

export const layout = 'wide';

export default function TrailAboveHeading() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)', width: '100%', maxWidth: 560 }}>
      <Breadcrumb aria-label='Breadcrumb' size='sm'>
        <BreadcrumbList>
          <BreadcrumbItem>
            <Tooltip>
              <TooltipTrigger asChild>
                <BreadcrumbLink href='#home' aria-label='Home'>
                  <Icon width='1em' height='1em' style={{ verticalAlign: '-0.125em' }}><HouseIcon /></Icon>
                </BreadcrumbLink>
              </TooltipTrigger>
              <TooltipContent><Text textStyle='body-sm'>Home</Text></TooltipContent>
            </Tooltip>
          </BreadcrumbItem>
          {separator}
          <BreadcrumbItem><BreadcrumbLink href='#projects'>Projects</BreadcrumbLink></BreadcrumbItem>
          {separator}
          <BreadcrumbItem><BreadcrumbLink href='#spring-release'>Spring release</BreadcrumbLink></BreadcrumbItem>
          {separator}
          <BreadcrumbItem><BreadcrumbLink href='#tasks' current>Tasks</BreadcrumbLink></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div style={{ display: 'grid', gap: 'var(--spacing-2)' }}>
        <Heading as='h2' textStyle='title-lg'>Tasks</Heading>
        <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>12 of 18 tasks are done</Text>
      </div>
    </div>
  );
}
```
<!-- /example -->

### Basic: your own separator

The separator is any glyph you pass, here a `/` in a compact settings trail. A class on `Breadcrumb` sets `--link-color` on the current page, so it stands out in the primary label color.

<!-- example: breadcrumb/custom-separator.tsx -->
```tsx
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '@vega-ui/react';
import './examples.css';

export default function CustomSeparator() {
  return (
    <Breadcrumb aria-label='Breadcrumb' size='xs' className='breadcrumbStrongCurrent'>
      <BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink href='#settings'>Settings</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator>/</BreadcrumbSeparator>
        <BreadcrumbItem><BreadcrumbLink href='#team'>Team</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator>/</BreadcrumbSeparator>
        <BreadcrumbItem><BreadcrumbLink href='#roles' current>Roles</BreadcrumbLink></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
```
<!-- /example -->

## Controlled/Stateful

### Controlled/Stateful: router links

In a workspace the trail follows the route: the app builds it from the current path, and every `BreadcrumbLink asChild` renders the router link with the address on the child. Clicking a level navigates there, and the trail shortens.

<!-- example: breadcrumb/router-links.tsx -->
```tsx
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
```
<!-- /example -->

## Layout/Overlay

### Layout/Overlay: hidden levels in a menu

A deep trail keeps its first level and the last two; the middle levels move into a `Menu`. Its trigger is a square transparent `Button` with `…` and its own `aria-label`, and every hidden level is a link in the menu.

<!-- example: breadcrumb/hidden-levels-menu.tsx -->
```tsx
import { ChevronRightIcon, HouseIcon } from '@vega-ui/icons';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  Button,
  Icon,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Text,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@vega-ui/react';
import type { CSSProperties } from 'react';
import './examples.css';

const separator = (
  <BreadcrumbSeparator>
    <Icon className='directionalIcon' width='0.5em' height='1em'><ChevronRightIcon viewBox='6 0 12 24' /></Icon>
  </BreadcrumbSeparator>
);

const hidden = [
  { href: '#workspace', label: 'Workspace' },
  { href: '#projects', label: 'Projects' },
  { href: '#spring-release', label: 'Spring release' },
  { href: '#tasks', label: 'Tasks' },
];

export const layout = 'wide';

export default function HiddenLevelsMenu() {
  return (
    <Breadcrumb aria-label='Breadcrumb' size='sm'>
      <BreadcrumbList>
        <BreadcrumbItem>
          <Tooltip>
            <TooltipTrigger asChild>
              <BreadcrumbLink href='#home' aria-label='Home'>
                <Icon width='1em' height='1em' style={{ verticalAlign: '-0.125em' }}><HouseIcon /></Icon>
              </BreadcrumbLink>
            </TooltipTrigger>
            <TooltipContent><Text textStyle='body-sm'>Home</Text></TooltipContent>
          </Tooltip>
        </BreadcrumbItem>
        {separator}
        <BreadcrumbItem>
          <Menu placement='bottom-start'>
            <MenuTrigger asChild>
              <Button
                square
                aria-label='Hidden levels'
                variant='secondary'
                appearance='transparent'
                style={{ '--button-height': '24px' } as CSSProperties}
              >
                …
              </Button>
            </MenuTrigger>
            <MenuContent aria-label='Hidden levels'>
              {hidden.map((level) => (
                <MenuItem key={level.href} asChild><a href={level.href}>{level.label}</a></MenuItem>
              ))}
            </MenuContent>
          </Menu>
        </BreadcrumbItem>
        {separator}
        <BreadcrumbItem><BreadcrumbLink href='#pricing-page'>Pricing page</BreadcrumbLink></BreadcrumbItem>
        {separator}
        <BreadcrumbItem><BreadcrumbLink href='#comments' current>Comments</BreadcrumbLink></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
```
<!-- /example -->

### Layout/Overlay: switching to a sibling page

The current level opens a menu of its siblings, like a section picker in settings. The trigger keeps `current`, so it is still announced as the current page.

<!-- example: breadcrumb/sibling-menu.tsx -->
```tsx
import { ChevronDownIcon, ChevronRightIcon } from '@vega-ui/icons';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  Icon,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Text,
} from '@vega-ui/react';
import { useState } from 'react';
import './examples.css';

const separator = (
  <BreadcrumbSeparator>
    <Icon className='directionalIcon' width='0.5em' height='1em'><ChevronRightIcon viewBox='6 0 12 24' /></Icon>
  </BreadcrumbSeparator>
);

const sections = ['Members', 'Roles', 'Billing', 'Integrations', 'Security'];

export const layout = 'wide';

export default function SiblingMenu() {
  const [section, setSection] = useState('Members');

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: 560 }}>
      <Breadcrumb aria-label='Breadcrumb' size='sm'>
        <BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink href='#settings'>Settings</BreadcrumbLink></BreadcrumbItem>
          {separator}
          <BreadcrumbItem><BreadcrumbLink href='#workspace'>Workspace</BreadcrumbLink></BreadcrumbItem>
          {separator}
          <BreadcrumbItem>
            <Menu placement='bottom-start'>
              <MenuTrigger asChild>
                <BreadcrumbLink asChild current>
                  <button type='button' aria-label={`${section}, switch section`} style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)' }}>
                    <span style={{ minWidth: 0, overflowX: 'clip', textOverflow: 'ellipsis' }}>{section}</span>
                    <Icon width='0.75em' height='0.75em' style={{ flexShrink: 0 }}><ChevronDownIcon /></Icon>
                  </button>
                </BreadcrumbLink>
              </MenuTrigger>
              <MenuContent aria-label='Sections'>
                {sections.map((item) => (
                  <MenuItem key={item} onClick={() => setSection(item)}>{item}</MenuItem>
                ))}
              </MenuContent>
            </Menu>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Showing the {section.toLowerCase()} settings of the workspace.</Text>
    </div>
  );
}
```
<!-- /example -->

### Layout/Overlay: parent link on a phone

In a narrow container the trail hides every item except the parent page and shows a back chevron before it. This is plain CSS with a container query; the full trail stays in the markup for wide screens.

<!-- example: breadcrumb/parent-link-on-phone.tsx -->
```tsx
import { ChevronLeftIcon, ChevronRightIcon, HouseIcon } from '@vega-ui/icons';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  Icon,
  Text,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@vega-ui/react';
import './examples.css';

const separator = (
  <BreadcrumbSeparator>
    <Icon className='directionalIcon' width='0.5em' height='1em'><ChevronRightIcon viewBox='6 0 12 24' /></Icon>
  </BreadcrumbSeparator>
);

function Trail() {
  return (
    <div className='breadcrumbCompact'>
      <Breadcrumb aria-label='Breadcrumb' size='sm'>
        <BreadcrumbList>
          <BreadcrumbItem>
            <Tooltip>
              <TooltipTrigger asChild>
                <BreadcrumbLink href='#home' aria-label='Home'>
                  <Icon width='1em' height='1em' style={{ verticalAlign: '-0.125em' }}><HouseIcon /></Icon>
                </BreadcrumbLink>
              </TooltipTrigger>
              <TooltipContent><Text textStyle='body-sm'>Home</Text></TooltipContent>
            </Tooltip>
          </BreadcrumbItem>
          {separator}
          <BreadcrumbItem><BreadcrumbLink href='#projects'>Projects</BreadcrumbLink></BreadcrumbItem>
          {separator}
          <BreadcrumbItem>
            <BreadcrumbLink href='#spring-release'>
              <span className='breadcrumbBack'>
                <Icon className='directionalIcon' width='0.5em' height='1em' style={{ marginInlineEnd: 'var(--spacing-3)', verticalAlign: 'middle' }}><ChevronLeftIcon viewBox='6 0 12 24' /></Icon>
              </span>
              Spring release
            </BreadcrumbLink>
          </BreadcrumbItem>
          {separator}
          <BreadcrumbItem><BreadcrumbLink href='#tasks' current>Tasks</BreadcrumbLink></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    </div>
  );
}

export const layout = 'wide';

export default function ParentLinkOnPhone() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-12)', width: '100%' }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-4)', flex: '1 1 380px' }}>
        <Text textStyle='caption' style={{ color: 'var(--label-tertiary)' }}>Wide container</Text>
        <Trail />
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-4)', flex: '0 1 280px' }}>
        <Text textStyle='caption' style={{ color: 'var(--label-tertiary)' }}>Phone width</Text>
        <Trail />
      </div>
    </div>
  );
}
```
<!-- /example -->

## Edge

### Edge: long names

A report name does not fit in 320px: it is shortened with an ellipsis while the short names keep their width. The heading below repeats the full name.

<!-- example: breadcrumb/long-names.tsx -->
```tsx
import { ChevronRightIcon, HouseIcon } from '@vega-ui/icons';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  Heading,
  Icon,
  Text,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@vega-ui/react';
import './examples.css';

const separator = (
  <BreadcrumbSeparator>
    <Icon className='directionalIcon' width='0.5em' height='1em'><ChevronRightIcon viewBox='6 0 12 24' /></Icon>
  </BreadcrumbSeparator>
);

const report = 'Quarterly revenue report for the European and Middle Eastern regions';

export default function LongNames() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)', width: 320 }}>
      <Breadcrumb aria-label='Breadcrumb' size='sm'>
        <BreadcrumbList>
          <BreadcrumbItem>
            <Tooltip>
              <TooltipTrigger asChild>
                <BreadcrumbLink href='#home' aria-label='Home'>
                  <Icon width='1em' height='1em' style={{ verticalAlign: '-0.125em' }}><HouseIcon /></Icon>
                </BreadcrumbLink>
              </TooltipTrigger>
              <TooltipContent><Text textStyle='body-sm'>Home</Text></TooltipContent>
            </Tooltip>
          </BreadcrumbItem>
          {separator}
          <BreadcrumbItem><BreadcrumbLink href='#reports'>Reports</BreadcrumbLink></BreadcrumbItem>
          {separator}
          <BreadcrumbItem><BreadcrumbLink href='#report' current>{report}</BreadcrumbLink></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Heading as='h2' textStyle='title'>{report}</Heading>
    </div>
  );
}
```
<!-- /example -->
