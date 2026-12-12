# Breadcrumb: примеры

## Базовый

### Базовый: цепочка над заголовком

Список задач показывает своё место в рабочем пространстве: главная в виде иконки домика с подсказкой, проекты, проект и его задачи. Цепочка стоит над заголовком страницы в `size='sm'`, каждый уровень — настоящая ссылка, а последний — текущая страница.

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

### Базовый: свой разделитель

Разделитель — любой переданный глиф, здесь `/` в компактной цепочке настроек. Класс на `Breadcrumb` задаёт `--link-color` текущей странице, и она выделяется основным цветом подписи.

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

## Контролируемый/с состоянием

### Контролируемый/с состоянием: ссылки роутера

В рабочем пространстве цепочка следует за маршрутом: приложение строит её из текущего пути, и каждый `BreadcrumbLink asChild` рендерит ссылку роутера с адресом на дочернем элементе. Клик по уровню переходит туда, и цепочка укорачивается.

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

## Раскладка/оверлей

### Раскладка/оверлей: скрытые уровни в меню

Глубокая цепочка оставляет первый уровень и два последних; средние уходят в `Menu`. Его кнопка — квадратный прозрачный `Button` с `…` и собственным `aria-label`, а каждый скрытый уровень — ссылка в меню.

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

### Раскладка/оверлей: переход на соседнюю страницу

Текущий уровень открывает меню соседних страниц, как выбор раздела в настройках. Кнопка сохраняет `current`, поэтому по-прежнему объявляется текущей страницей.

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

### Раскладка/оверлей: ссылка на родителя на телефоне

В узком контейнере цепочка скрывает все элементы, кроме родительской страницы, и показывает перед ней шеврон «назад». Это обычный CSS с container query; полная цепочка остаётся в разметке для широких экранов.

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

## Пограничный случай

### Пограничный случай: длинные названия

Название отчёта не помещается в 320px: оно сокращается многоточием, а короткие названия сохраняют ширину. Заголовок ниже повторяет полное название.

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
