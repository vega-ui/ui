# Breadcrumb: анатомия

## Обзор

`Breadcrumb` — ориентир `<nav>` с упорядоченным списком ссылок на уровни выше текущей страницы. Корень задаёт размер текста, `BreadcrumbList` выстраивает цепочку в одну строку, каждый `BreadcrumbItem` держит одну ссылку, а `BreadcrumbSeparator` рисует глиф между двумя элементами.

## Обязательные части

### `Breadcrumb`

Обязателен. Рендерит `<nav>` и через `size` задаёт размер текста всего, что внутри. Дайте ему имя через `aria-label`; библиотека его не задаёт.

### `BreadcrumbList`

Обязателен. Рендерит `<ol>` и выстраивает элементы в одну строку, без маркеров, отступов и полей браузерного списка. Когда цепочка не помещается, длинные названия сжимаются с многоточием, а короткие сохраняют ширину.

### `BreadcrumbItem`

Обязателен вокруг каждой ссылки. Рендерит `<li>`; передайте ему `className` или `style`, чтобы скрыть уровень, например на узком экране.

### `BreadcrumbLink`

Обязателен для каждого уровня. Его содержимое — название уровня или иконка с собственным `aria-label`. Рендерит `Link`, то есть `<a>` с подчёркиванием `Link`, которое здесь видно только при наведении. `current` отмечает текущую страницу через `aria-current='page'`. С `asChild` рендерит дочерний элемент: ссылку роутера или `<button type='button'>`, который открывает `Menu`.

## Необязательные части

### `BreadcrumbSeparator`

Необязателен, но на практике стоит между каждыми двумя элементами. Рендерит `<li aria-hidden>` вокруг глифа, переданного в `children`; глиф обязателен, сама библиотека его не рисует. Ставится прямо в `BreadcrumbList`, а не внутрь `BreadcrumbItem`.

### `Menu`

Необязателен. `Menu` внутри `BreadcrumbItem` перечисляет скрытые уровни за квадратным прозрачным `Button` с `…` или соседние страницы за `<button>`, оформленным как ссылка цепочки через `BreadcrumbLink asChild`.

## Порядок композиции

1. `Breadcrumb`
2. `BreadcrumbList`
3. повторяющиеся `BreadcrumbItem`, в каждом один `BreadcrumbLink` или один `Menu`
4. `BreadcrumbSeparator` прямо в `BreadcrumbList`, между двумя элементами

## Допустимые варианты композиции

Средние уровни свёрнуты в один элемент: `Menu`, кнопка которого — квадратный прозрачный `Button` с `…`. Разделители стоят между элементами, а не внутри них.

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

## Недопустимые варианты композиции

### Ссылка прямо в `BreadcrumbList`

В `<ol>` допустимы только `<li>`. Оборачивайте каждую ссылку в `BreadcrumbItem`.

### `BreadcrumbSeparator` внутри `BreadcrumbItem`

`BreadcrumbSeparator` сам рендерит `<li>`, поэтому обёртка вкладывает один элемент списка в другой, и разделитель считается уровнем.

### Разделитель, написанный текстом

`/` или `>` рядом со ссылкой скринридеры зачитывают вслух. Положите глиф в `BreadcrumbSeparator`, который его скрывает.

### Многоточие, которое скрывает уровни без способа до них добраться

Простой элемент `…` прячет средние уровни от всех. Сверните их в `Menu` или убедитесь, что ссылка на родительскую страницу всё равно туда ведёт.
