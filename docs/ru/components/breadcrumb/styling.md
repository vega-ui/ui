# Breadcrumb: стилизация

## Обзор

`BreadcrumbLink` — это `Link` с цветами цепочки: каждый уровень во второстепенном цвете подписи, подчёркивание `Link` видно только при наведении, а у текущей страницы его нет. `Breadcrumb` задаёт размер текста, а `BreadcrumbList` держит цепочку в одну строку с многоточием для названий, которые не помещаются.

## Публичные CSS-переменные

Отдельных публичных переменных `--breadcrumb-*` нет. Ссылки берут цвета из переменных `Link`, которые задаёт `BreadcrumbLink`:

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--link-color` | `BreadcrumbLink` | цвет текста в покое, `--label-secondary` |
| `--link-hover-color` | `BreadcrumbLink` | цвет текста и подчёркивания при наведении, `--label-primary`; текущая страница сохраняет `--link-color` |
| `--link-decoration-color` | `BreadcrumbLink` | цвет подчёркивания в покое, `transparent` |
| `--spacing-6` | `BreadcrumbList` | промежуток между элементами и разделителями |
| `--label-tertiary` | `BreadcrumbSeparator` | цвет разделителя |

## Переменные уровня частей

### `Breadcrumb`

`<nav>` задаёт шрифт, а размер текста — по `size` через `data-size`: токены темы `--control-<size>-font-size` и `--control-<size>-line-height`, тот же текст, что у контролов этого размера, поэтому крошки рядом с кнопкой или полем совпадают с ними по тексту.

### `BreadcrumbList`

Однострочная сетка: каждый элемент шириной со своё содержимое, а элемент со ссылкой сжимается меньше него, только когда ряд не помещается. Разделители и другое содержимое, например кнопка меню, сохраняют ширину. Без маркеров, отступов и полей списка.

### `BreadcrumbItem`

Flex-`<li>`. Элемент с `BreadcrumbLink` сжимается вместе с ней, элемент с другим содержимым сохраняет ширину. Стилизуйте его, чтобы скрыть уровень, например в container query.

### `BreadcrumbLink`

Одна строка с `text-overflow: ellipsis`. Вертикальные поля делают цель высотой не меньше 24px, поэтому цепочка высотой со свои цели и ничего не выступает из `Breadcrumb` в прокручиваемый контейнер вокруг. `overflow-x: clip` обрезает длинный текст, не создавая прокручиваемый контейнер. `<button>`, отрендеренный через `asChild`, теряет рамку, фон и боковые поля и берёт шрифт цепочки, поэтому кнопка меню выглядит как остальные уровни.

### `BreadcrumbSeparator`

Flex-`<li>`, который центрирует глиф по вертикали, в цвете `--label-tertiary`, без возможности выделения. Глиф с размером в `em` следует за `size`.

## Взаимодействие состояний и вариантов

- `size` меняет размер текста; промежутки остаются прежними
- наведение затемняет ссылку до `--link-hover-color` и показывает подчёркивание с анимацией отступа `Link`
- `current` сохраняет цвет ссылки и никогда не показывает подчёркивание
- фокус показывает обводку фокуса `Link`

## Примеры

### Перекрашенная текущая страница

Класс на `Breadcrumb` задаёт `--link-color` текущей странице, и она рисуется основным цветом подписи, а остальные уровни сохраняют свой.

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
    <Breadcrumb aria-label='Breadcrumb' size='sm' className='breadcrumbStrongCurrent'>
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

## Не переопределяйте

- `overflow` у `BreadcrumbLink`: `hidden` создаёт прокручиваемый контейнер, который поиск по странице может прокрутить внутри ссылки
- вертикальные поля `BreadcrumbLink`: они держат цель высотой 24px и не дают обрезать подчёркивание при наведении
- `color` прямо на ссылках: он фиксирует один цвет для всех состояний; задавайте переменные `--link-*`
