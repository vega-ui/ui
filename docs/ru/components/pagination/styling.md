# Pagination: стилизация

## Обзор

`PaginationLink` берёт оформление у `Button`, а `size` и `variant` наследует от `Pagination` через пользовательские свойства. Слой, специфичный для пагинации, управляет раскладкой ряда и квадратной формой ссылок.

## Публичные CSS-переменные

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--pagination-item-size` | `Pagination`, `PaginationItem` | сторона ссылки для `size` у `Pagination` и минимальная ширина каждого элемента |
| `--pagination-font-size` | `Pagination`, `PaginationItem` | размер шрифта ссылки для `size` у `Pagination` |
| `--pagination-color` | `Pagination`, `PaginationItem` | цвет текста ссылки для `variant` у `Pagination` |
| `--button-size`, `--button-padding-inline`, `--button-font-size`, `--button-line-height` | `Pagination`, `PaginationLink` | свойства размера [Button](../button/styling.md) для `size` у `Pagination` |
| `--button-fill-color`, `--button-fill-background-color`, `--button-accent-color`, `--button-outline-border-color`, `--button-ghost-background-color`, `--button-tint-background-color` и их состояния | `Pagination`, `PaginationLink` | свойства варианта [ButtonBase](../button-base/styling.md) для `variant` у `Pagination` |
| `--spacing-2` | `PaginationList` | промежуток между элементами |
| `--padding-inline` | `PaginationLink` | равна `0`, чтобы блок был квадратным |
| `--icon-size` | `PaginationLink` | размер иконки, треть высоты кнопки |

## Переменные уровня частей

### `Pagination`

`<nav>` сам ничего не стилизует. Для своих `size` и `variant` через `data-size` и `data-variant` он задаёт `--pagination-item-size`, `--pagination-font-size` и `--pagination-color` — сторону, размер шрифта и цвет ссылки, поэтому содержимое рядом со списком сохраняет свой вид. Ещё он задаёт свойства размера и варианта `Button` и `ButtonBase`, которые наследуют ссылки. Задайте ему стили раскладки, если в нём есть что-то кроме списка, например `Text` со статусом рядом с `PaginationList`.

### `PaginationList`

Flex-ряд с промежутком `--spacing-2` между элементами, без маркеров списка и без браузерных отступов.

### `PaginationItem`

Flex-элемент `<li>`, который центрирует содержимое, даёт ему шрифт, начертание и цвет ссылки и не уже ссылки, поэтому элемент с `…` встаёт на место страницы, не сдвигая ряд. Ширина следует за `size` у `Pagination`: ссылка с собственным меньшим `size` всё равно стоит в элементе шириной со ссылки корня. Стилизуйте его, чтобы скрыть элемент или сдвинуть его в ряду, например через `margin-inline-start: auto`.

### `PaginationLink`

Квадратная `Button` с оформлением `transparent`, а при `current` — `fill`; `appearance` переопределяет оба. Ссылка с `aria-disabled='true'` и `<button disabled>`, отрендеренная через `asChild`, получают отключённый вид `Button`.

## Взаимодействие состояний и вариантов

- `size` и `variant` передаются из `Pagination` в каждый `PaginationLink` через наследуемые свойства; ссылка со своими `size` или `variant` получает свои `data-size` или `data-variant` и переопределяет их
- текущая страница меняет оформление ссылки на `fill`
- многоточие остаётся визуально пассивным; текст статуса — ваш собственный `Text`, и стилизуете его вы

## Примеры

### Второстепенная пагинация с текстом статуса

`variant='secondary'` на корне применяется к обеим стрелкам. Статус между ними — `Text` внутри `PaginationItem` со своими отступами и цветом.

<!-- example: pagination/secondary-pagination-text.tsx -->
```tsx
import { ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';
import {
  Icon,
  Pagination,
  PaginationItem,
  PaginationLink,
  PaginationList,
  Text,
} from '@vega-ui/react';
import { useState } from 'react';

export default function SecondaryPaginationText() {
  const total = 20;
  const [page, setPage] = useState(3);

  return (
    <Pagination aria-label='Gallery pages' variant='secondary'>
      <PaginationList>
        <PaginationItem>
          <PaginationLink asChild>
            <button type='button' aria-label='Previous page' disabled={page === 1} onClick={() => setPage(page - 1)}>
              <Icon><ChevronLeftIcon /></Icon>
            </button>
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <Text textStyle='label-lg' aria-live='polite' style={{ paddingInline: 'var(--spacing-8)', color: 'var(--color-secondary-500)', whiteSpace: 'nowrap' }}>
            Page {page} of {total}
          </Text>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink asChild>
            <button type='button' aria-label='Next page' disabled={page === total} onClick={() => setPage(page + 1)}>
              <Icon><ChevronRightIcon /></Icon>
            </button>
          </PaginationLink>
        </PaginationItem>
      </PaginationList>
    </Pagination>
  );
}
```
<!-- /example -->

## Не переопределяйте

- не стилизуйте многоточие как интерактивный элемент страницы
- не делайте ссылки страниц неквадратными без продуктовой необходимости
- не убирайте визуальное различие между текущей страницей и остальными
