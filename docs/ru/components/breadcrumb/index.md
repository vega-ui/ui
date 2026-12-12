# Breadcrumb

## Профиль документа

`compound`

## Кратко

`Breadcrumb` — [составной компонент](../../glossary.md#составной-компонент-compound-component), который показывает место текущей страницы в иерархии: ориентир `<nav>` с упорядоченным списком ссылок от верхнего уровня до текущей страницы. Он не хранит состояние и не рисует иконки: приложение строит цепочку, отмечает текущую страницу через `current` и передаёт глиф каждого разделителя. Цепочка остаётся в одну строку, а название, которое не помещается, сокращается многоточием.

## Импорты

```tsx
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  type BreadcrumbItemProps,
  type BreadcrumbLinkProps,
  type BreadcrumbListProps,
  type BreadcrumbProps,
  type BreadcrumbSeparatorProps,
  type BreadcrumbSize,
} from '@vega-ui/react';
```

## Экспортируемые типы

- `BreadcrumbProps`
- `BreadcrumbListProps`
- `BreadcrumbItemProps`
- `BreadcrumbLinkProps`
- `BreadcrumbSeparatorProps`
- `BreadcrumbSize`

## Минимальная композиция

`Breadcrumb` рендерит `<nav>` с именем из `aria-label`; `BreadcrumbList` рендерит `<ol>`, а каждый `BreadcrumbItem` — это один `<li>` вокруг `BreadcrumbLink`. Первый уровень — иконка домика: ссылке только с иконкой нужен собственный `aria-label`, а `Tooltip` показывает то же имя при наведении и фокусе. `current` отмечает последнюю ссылку как текущую страницу. Между элементами стоит `BreadcrumbSeparator` с вашим глифом: здесь шеврон из `@vega-ui/icons`, обрезанный через `viewBox='6 0 12 24'`, чтобы у него не было боковых полей, и заданный в `em`, чтобы он следовал за размером текста. Класс `directionalIcon` отражает его в тексте справа налево через `.directionalIcon:dir(rtl) { transform: scaleX(-1); }`.

<!-- example: breadcrumb/minimal-composition.tsx -->
```tsx
import { ChevronRightIcon, HouseIcon } from '@vega-ui/icons';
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

export default function MinimalComposition() {
  return (
    <Breadcrumb aria-label='Breadcrumb'>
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
        <BreadcrumbSeparator>
          <Icon className='directionalIcon' width='0.5em' height='1em'><ChevronRightIcon viewBox='6 0 12 24' /></Icon>
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbLink href='#projects'>Projects</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>
          <Icon className='directionalIcon' width='0.5em' height='1em'><ChevronRightIcon viewBox='6 0 12 24' /></Icon>
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbLink href='#spring-release' current>Spring release</BreadcrumbLink>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
```
<!-- /example -->

## Свой компонент

Минимальная композиция выше показывает части на своих местах. В приложении соберите их один раз в своём файле, со своим глифом разделителя, и импортируйте этот компонент везде. `MyBreadcrumbSeparator` хранит шеврон, `MyBreadcrumbHome` рисует первый уровень иконкой домика с подсказкой, а `MyBreadcrumb` принимает этот уровень в `home`, остальную цепочку — в `items` и отмечает последний уровень как текущую страницу. См. [Рецепты компонентов](../../recipes.md).

<!-- example: breadcrumb/recipe.tsx -->
```tsx
import { ChevronRightIcon, HouseIcon } from '@vega-ui/icons';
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
  type BreadcrumbProps,
} from '@vega-ui/react';
import { Fragment } from 'react';
import './examples.css';

interface Crumb {
  label: string
  href: string
}

export function MyBreadcrumbSeparator() {
  return (
    <BreadcrumbSeparator>
      <Icon className='directionalIcon' width='0.5em' height='1em'><ChevronRightIcon viewBox='6 0 12 24' /></Icon>
    </BreadcrumbSeparator>
  );
}

export function MyBreadcrumbHome({ label, href }: Crumb) {
  return (
    <BreadcrumbItem>
      <Tooltip>
        <TooltipTrigger asChild>
          <BreadcrumbLink href={href} aria-label={label}>
            <Icon width='1em' height='1em' style={{ verticalAlign: '-0.125em' }}><HouseIcon /></Icon>
          </BreadcrumbLink>
        </TooltipTrigger>
        <TooltipContent><Text textStyle='body-sm'>{label}</Text></TooltipContent>
      </Tooltip>
    </BreadcrumbItem>
  );
}

interface MyBreadcrumbProps extends BreadcrumbProps {
  home: Crumb
  items: Crumb[]
}

export function MyBreadcrumb({ home, items, ...props }: MyBreadcrumbProps) {
  const lastIndex = items.length - 1;

  return (
    <Breadcrumb {...props}>
      <BreadcrumbList>
        <MyBreadcrumbHome {...home} />
        {items.map((item, index) => (
          <Fragment key={item.href}>
            <MyBreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href={item.href} current={index === lastIndex}>{item.label}</BreadcrumbLink>
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export default function Recipe() {
  return (
    <MyBreadcrumb
      aria-label='Breadcrumb'
      size='sm'
      home={{ label: 'Home', href: '#home' }}
      items={[
        { label: 'Projects', href: '#projects' },
        { label: 'Spring release', href: '#spring-release' },
        { label: 'Tasks', href: '#tasks' },
      ]}
    />
  );
}
```
<!-- /example -->

## Обязательные части

- `Breadcrumb`: ориентир `<nav>` с именем из `aria-label` и размер текста `size`
- `BreadcrumbList`: `<ol>`, который выстраивает цепочку в одну строку
- `BreadcrumbItem`: `<li>` вокруг каждой ссылки
- `BreadcrumbLink`: `Link` на страницу цепочки, а с `asChild` — ссылка роутера или `<button>`

## Необязательные части

- `BreadcrumbSeparator`: `<li aria-hidden>` с переданным вами глифом между двумя элементами; он ставится прямо в `BreadcrumbList`
- `Menu` из `@vega-ui/react` внутри `BreadcrumbItem`, чтобы свернуть скрытые уровни или перейти на соседнюю страницу

## Порядок композиции

1. `Breadcrumb`
2. `BreadcrumbList`
3. повторяющиеся `BreadcrumbItem`, в каждом один `BreadcrumbLink` или один `Menu`
4. `BreadcrumbSeparator` прямо в `BreadcrumbList`, между двумя элементами

## Варианты

- Размер: `xs`, `sm`, `md`, `lg` или `xl`, по умолчанию `md`; задаёт размер текста, и глиф разделителя в `em` следует за ним
- Первый уровень: текст или иконка с собственным `aria-label` и `Tooltip`
- Текущая страница: `current` на `BreadcrumbLink` ставит `aria-current='page'` и оставляет ссылку без подчёркивания при наведении
- Разделитель: любой переданный глиф, например иконка шеврона или `/`
- Модель взаимодействия: по умолчанию `<a href>`, через `asChild` — ссылка роутера или `<button type='button'>`

## Связанные документы

- [Анатомия](./anatomy.md)
- [Примеры](./examples.md)
- [API](./api.md)
- [Стилизация](./styling.md)
- [Доступность](./accessibility.md)
- [Сравнение](./comparison.md)
- [Паттерны](./patterns.md)
- [Решение проблем](./troubleshooting.md)

## Пограничные случаи

- Цепочка — одна строка. Длинное название сокращается многоточием, а короткие сохраняют ширину; доступное имя остаётся полным. Повторите полное название текущей страницы в заголовке страницы.
- Глубокая цепочка на узком экране: сверните средние уровни в `Menu` или покажите только ссылку на родительскую страницу. См. [Паттерны](./patterns.md).
- Текущая страница обычно последний элемент. Оставьте её ссылкой с `current` или уберите, если заголовок страницы уже её называет.
- В тексте справа налево цепочка идёт справа налево, и шеврон должен смотреть влево: отразите иконку через `:dir(rtl)`. `/` отражать не нужно.
- Цепочка из одного элемента ничего не сообщает: рендерите `Breadcrumb` со второго уровня.

## Частые ошибки

- Оставлять `Breadcrumb` без `aria-label`, и у ориентира нет имени.
- Писать разделитель текстом внутри `BreadcrumbLink` или `BreadcrumbItem`: скринридеры его зачитывают. Используйте `BreadcrumbSeparator`, он от них скрыт.
- Оборачивать `BreadcrumbSeparator` в `BreadcrumbItem`: он сам рендерит `<li>`.
- Оставлять ссылку-иконку первого уровня без `aria-label`: подсказка только описывает ссылку, но не называет её.
- Забывать `current` на текущей странице.
- Делать хлебные крошки единственной навигацией плоского сайта или шагами мастера: они показывают место в иерархии, а не историю и не прогресс.
