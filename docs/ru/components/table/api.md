# Table: API

## Пропсы корня


<!-- AUTO-GENERATED:ROOT_API:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLTableElement>` | — | Нет | Ref на нативный HTML-элемент `<table>`. Полезен для фокуса, измерений или императивного доступа. |

Также принимает все атрибуты `<table>`.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Дочерние части

- `TableCaption`: нативный `<caption>`, который называет таблицу.
- `TableHead`: семантическая секция заголовка.
- `TableBody`: семантическая секция тела.
- `TableFoot`: семантическая секция подвала.
- `TableRow`: структура строки.
- `TableHeading`: ячейка заголовка.
- `TableData`: ячейка данных.

### `TableBody`

<!-- AUTO-GENERATED:PART_API:TableBody:start -->
Также принимает все атрибуты `<tbody>`.
<!-- AUTO-GENERATED:PART_API:TableBody:end -->

### `TableCaption`

<!-- AUTO-GENERATED:PART_API:TableCaption:start -->
Также принимает все атрибуты `<caption>`.
<!-- AUTO-GENERATED:PART_API:TableCaption:end -->

### `TableData`

<!-- AUTO-GENERATED:PART_API:TableData:start -->
Также принимает все HTML-атрибуты.
<!-- AUTO-GENERATED:PART_API:TableData:end -->

### `TableFoot`

<!-- AUTO-GENERATED:PART_API:TableFoot:start -->
Также принимает все атрибуты `<tbody>`.
<!-- AUTO-GENERATED:PART_API:TableFoot:end -->

### `TableHead`

<!-- AUTO-GENERATED:PART_API:TableHead:start -->
Также принимает все атрибуты `<tbody>`.
<!-- AUTO-GENERATED:PART_API:TableHead:end -->

### `TableRow`

<!-- AUTO-GENERATED:PART_API:TableRow:start -->
Также принимает все атрибуты `<tr>`.
<!-- AUTO-GENERATED:PART_API:TableRow:end -->

### `TableHeading`

<!-- AUTO-GENERATED:PART_API:TableHeading:start -->
Также принимает все HTML-атрибуты.
<!-- AUTO-GENERATED:PART_API:TableHeading:end -->

## Типы

- `TableProps`
- `TableCaptionProps`
- `TableHeadProps`
- `TableBodyProps`
- `TableFootProps`
- `TableRowProps`
- `TableHeadingProps`
- `TableDataProps`

## Модель состояния

- `Table` не владеет интерактивным состоянием строк, как это делает `Grid`.
