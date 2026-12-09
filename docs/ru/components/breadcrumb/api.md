# Breadcrumb: API

## Пропсы корня

<!-- AUTO-GENERATED:ROOT_API:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLElement>` | — | Нет | Ref, передаваемый на нижележащий элемент `<nav>`. |
| `size` | `BreadcrumbSize` | `'md'` | Нет | Размер текста ссылок и разделителей внутри. |

Также принимает все HTML-атрибуты.
<!-- AUTO-GENERATED:ROOT_API:end -->

`Breadcrumb` рендерит `<nav>` и принимает его атрибуты. Передайте `aria-label`, чтобы дать ориентиру имя.

## Дочерние части

- `BreadcrumbList`: `<ol>` цепочки.
- `BreadcrumbItem`: один `<li>` вокруг ссылки или `Menu`.
- `BreadcrumbLink`: `Link` на уровень, по умолчанию `<a>`, а с `asChild` — ссылка роутера или `<button>`.
- `BreadcrumbSeparator`: `<li aria-hidden>` вокруг глифа между двумя элементами, ставится прямо в `BreadcrumbList`.

### `BreadcrumbList`

<!-- AUTO-GENERATED:PART_API:BreadcrumbList:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLOListElement>` | — | Нет | Ref, передаваемый на нижележащий элемент `<ol>`. |

Также принимает все атрибуты `<ol>`.
<!-- AUTO-GENERATED:PART_API:BreadcrumbList:end -->

### `BreadcrumbItem`

<!-- AUTO-GENERATED:PART_API:BreadcrumbItem:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLLIElement>` | — | Нет | Ref, передаваемый на нижележащий элемент `<li>`. |

Также принимает все атрибуты `<li>`.
<!-- AUTO-GENERATED:PART_API:BreadcrumbItem:end -->

### `BreadcrumbLink`

<!-- AUTO-GENERATED:PART_API:BreadcrumbLink:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `current` | `boolean` | — | Нет | Отмечает ссылку как текущую страницу через `aria-current='page'` и оставляет её без подчёркивания при наведении. |
| `asChild` | `boolean` | — | Нет | Рендерит ссылку как дочерний компонент через `Slot` (например, `asChild` в Radix UI). Полезно для композиции ссылок с библиотеками маршрутизации вроде Next.js (`<Link>`) или `react-router`. |
| `ref` | `Ref<HTMLAnchorElement>` | — | Нет | Ref на нижележащий элемент ссылки (`<a>`). Полезен для доступа к DOM, управления фокусом или измерений. |

Также принимает все атрибуты `<a>`.
<!-- AUTO-GENERATED:PART_API:BreadcrumbLink:end -->

`BreadcrumbLink` — это `Link` с цветами цепочки, поэтому принимает все пропсы `Link`. С `asChild` его пропсы уходят дочернему элементу, а тот сохраняет своё поведение: ссылка роутера получает адрес (`to`), `<button type='button'>` внутри `MenuTrigger asChild` открывает меню.

### `BreadcrumbSeparator`

<!-- AUTO-GENERATED:PART_API:BreadcrumbSeparator:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLLIElement>` | — | Нет | Ref, передаваемый на нижележащий элемент `<li>`. |
| `children` | `ReactNode` | — | Да | Глиф между двумя элементами, например иконка шеврона или `/`. |

Также принимает все атрибуты `<li>`.
<!-- AUTO-GENERATED:PART_API:BreadcrumbSeparator:end -->

`children` обязателен: передайте иконку, например шеврон с размером в `em`, или символ вроде `/`.

## Типы

- `BreadcrumbProps`
- `BreadcrumbListProps`
- `BreadcrumbItemProps`
- `BreadcrumbLinkProps`
- `BreadcrumbSeparatorProps`
- `BreadcrumbSize`: `'xs' | 'sm' | 'md' | 'lg' | 'xl'`

## Модель состояния

- `Breadcrumb` не владеет состоянием. `size` только задаёт размер текста через `data-size`.
- Цепочкой, адресами и маршрутизацией владеет приложение.
- `BreadcrumbLink current` ставит `aria-current='page'`; до наведения больше ничего не меняется.
- `Menu` скрытых уровней хранит своё состояние открытия, как любой `Menu`.
