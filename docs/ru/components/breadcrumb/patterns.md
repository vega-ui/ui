# Breadcrumb: паттерны

## Цепочка из маршрута

Когда использовать:

- иерархия повторяет URL, как в админке или каталоге магазина

Заметки по композиции:

- стройте уровни из текущего пути в приложении, а не в компоненте
- с роутером кладите его ссылку внутрь `BreadcrumbLink asChild`, а адрес указывайте на дочернем элементе
- отмечайте последний уровень через `current`

Компромиссы:

- цепочка совпадает с адресом без лишнего состояния
- для уровней без своей страницы нужно решение: пропустить их или вести на ближайшую страницу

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

## Скрытые уровни в меню

Когда использовать:

- цепочка глубже, чем позволяет место, в том числе на десктопе

Заметки по композиции:

- оставьте первый уровень и один-два последних; средние перенесите в `Menu` внутри одного `BreadcrumbItem`
- кнопка — это `MenuTrigger asChild` вокруг квадратного `Button` с `appearance='transparent'`, `…` внутри и собственным `aria-label`
- каждый скрытый уровень — `MenuItem asChild` со ссылкой

Компромиссы:

- каждый уровень доступен за два действия
- средние уровни не видны с первого взгляда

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

## Ссылка на родителя на телефоне

Когда использовать:

- экран слишком узкий для больше чем одного уровня

Заметки по композиции:

- оставьте полную цепочку в разметке и скройте CSS все элементы, кроме родительской страницы, в container или media query
- добавьте шеврон «назад» перед ссылкой на родителя, видимый только в узкой раскладке
- сохраните `aria-label` на `Breadcrumb`: скрытые элементы выпадают из списка, а ориентир всё равно называет себя

Компромиссы:

- один понятный путь наверх, самая частая потребность на телефоне
- уровни выше родителя из цепочки недоступны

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

## Переход между соседями

Когда использовать:

- пользователь часто переходит между страницами одного уровня, например разделами настроек

Заметки по композиции:

- превратите уровень в кнопку `Menu`, оформленную как ссылка цепочки, и перечислите соседей в меню
- сохраните `current` на кнопке, когда это текущая страница

Компромиссы:

- экономит подъём по иерархии
- кнопка выглядит как ссылка, но открывает меню; шеврон вниз их различает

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
