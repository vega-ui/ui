# FileField: API

## Пропсы корня

<!-- AUTO-GENERATED:ROOT_API:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `accept` | `string` | — | Нет | Типы файлов, которые поле предлагает в окне выбора и принимает FileFieldTarget внутри, как нативный `accept`: MIME-типы вроде `image/*` и расширения вроде `.pdf` через запятую. |
| `multiple` | `boolean` | — | Нет | Позволяет выбрать несколько файлов, как нативный `multiple`; без него FileFieldTarget принимает один файл. |
| `disabled` | `boolean` | — | Нет | Отключает поле, его триггер, кнопку очистки и FileFieldTarget внутри, как нативное файловое поле с `disabled`. |
| `onChangeFiles` | `(files: readonly File[]) => void` | — | Нет | Вызывается с файлами поля, когда пользователь их выбирает, и без файлов, когда сброс формы очищает поле. |
| `ref` | `Ref<HTMLDivElement>` | — | Нет | Ref, передаваемый корневому элементу. |

Также принимает все атрибуты `<div>`.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Дочерние части

- `FileFieldTrigger`: `<label>` вокруг поля в стиле Button.
- `FileFieldInput`: нативное файловое поле.
- `FileFieldValue`: имена файлов или плейсхолдер.
- `FileFieldClear`: кнопка, которая очищает поле.
- `FileFieldTarget`: [FileTarget](../file-target/), который записывает брошенные и вставленные файлы в поле.

### `FileFieldTrigger`

<!-- AUTO-GENERATED:PART_API:FileFieldTrigger:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `size` | `ButtonSize` | `the size of the TextField around it, otherwise 'md'` | Нет | Размер триггера по шкале Button. |
| `variant` | `ButtonBaseVariant` | `'primary'` | Нет | Цвет триггера, как `variant` у Button. |
| `appearance` | `ButtonBaseAppearance` | `'fill'` | Нет | Заливка триггера, как `appearance` у Button. |
| `square` | `boolean` | — | Нет | Делает триггер квадратным — такой же ширины, как высоты, — для одной иконки. Назовите FileFieldInput внутри него через `aria-label`. |
| `ref` | `Ref<HTMLLabelElement>` | — | Нет | Ref, передаваемый элементу `<label>`. |

Также принимает все атрибуты `<label>`.
<!-- AUTO-GENERATED:PART_API:FileFieldTrigger:end -->

### `FileFieldInput`

<!-- AUTO-GENERATED:PART_API:FileFieldInput:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLInputElement>` | — | Нет | Ref, передаваемый элементу поля. |

Также принимает все атрибуты `<input>`.
<!-- AUTO-GENERATED:PART_API:FileFieldInput:end -->

### `FileFieldValue`

<!-- AUTO-GENERATED:PART_API:FileFieldValue:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `placeholder` | `string` | — | Нет | Текст, который показывается, пока в поле нет файлов, например «No file chosen». Отмечается `data-placeholder`. |
| `ref` | `Ref<HTMLSpanElement>` | — | Нет | Ref, передаваемый элементу значения. |

Также принимает все атрибуты `<span>`.
<!-- AUTO-GENERATED:PART_API:FileFieldValue:end -->

### `FileFieldClear`

<!-- AUTO-GENERATED:PART_API:FileFieldClear:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | — | Нет | Если true, рендерит кнопку как дочерний компонент через `Slot` (например, из Radix UI). Включает полиморфный рендер — полезно, чтобы кнопка работала как ссылка или собственный тег. |
| `size` | `ButtonSize` | — | Нет | Определяет размер кнопки. Влияет на отступы, размер шрифта и общие габариты. Без него кнопка берёт размер группы вокруг, `'md'` вне группы. |
| `variant` | `ButtonBaseVariant` | — | Нет | Определяет визуальный стиль кнопки: цветовую схему и акцент. Без него кнопка берёт вариант группы вокруг, `'primary'` вне группы. |
| `appearance` | `ButtonBaseAppearance` | — | Нет | Настраивает структурный внешний вид кнопки (фон, рамка и т. д.). |
| `disabled` | `boolean` | — | Нет | Отключает кнопку при true. Запрещает взаимодействие и применяет визуальное отключённое состояние. С `asChild` ставится на дочерний элемент, как любой другой проп; у ссылки нет `disabled`, поэтому вместо него дайте ей `aria-disabled` и уберите `href`. |
| `className` | `string` | — | Нет | Необязательный собственный CSS-класс для элемента кнопки. Полезен для переопределений дизайн-системы или локальных стилей. |
| `children` | `ReactNode` | — | Нет | Содержимое кнопки — текст, иконка или любой React-узел. |
| `ref` | `Ref<HTMLButtonElement>` | — | Нет | Ref, передаваемый на нативный элемент `<button>`. Даёт прямой доступ к DOM для управления фокусом или измерений. |
| `square` | `false` | — | Нет | Делает кнопку квадратной — такой же ширины, как высоты, — для одной иконки. Назовите её через `aria-label` или `aria-labelledby`. |

Также принимает все атрибуты `<button>`.
<!-- AUTO-GENERATED:PART_API:FileFieldClear:end -->

### `FileFieldTarget`

<!-- AUTO-GENERATED:PART_API:FileFieldTarget:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `disabled` | `boolean` | — | Нет | Перестаёт принимать файлы: перетаскивание проходит мимо цели, а вставка внутри неё вставляет как обычно. По умолчанию берётся `disabled` у FileField. |
| `asChild` | `boolean` | — | Нет | Делает целью своего единственного потомка вместо `div`. |
| `ref` | `Ref<HTMLDivElement>` | — | Нет | Ref, передаваемый элементу цели. |
| `onAcceptFiles` | `(files: readonly File[]) => void` | — | Нет | Вызывается с файлами, брошенными на цель или вставленными в неё, которые она принимает. |
| `onRejectFiles` | `(files: readonly File[]) => void` | — | Нет | Вызывается с файлами, брошенными на цель или вставленными в неё, которые она не принимает: теми, которым не соответствует `accept`, или со всеми, когда она принимает один файл, а пришло несколько. |

Также принимает все атрибуты `<div>`.
<!-- AUTO-GENERATED:PART_API:FileFieldTarget:end -->

## Типы

- `FileFieldProps`
- `FileFieldTriggerProps`
- `FileFieldInputProps`: пропсы `<input>` без `type`, `value`, `defaultValue`, `accept`, `multiple` и `disabled`, которые он берёт у `FileField`
- `FileFieldValueProps`
- `FileFieldTargetProps`: пропсы [FileTarget](../file-target/api.md) без `accept` и `multiple`, которые он берёт у `FileField`
- `FileFieldClearProps`: пропсы [Button](../button/api.md)

## Модель состояния

- Источник истины — поле: оно хранит файлы, отправляет их и очищает при сбросе формы. `FileField` читает их и сообщает о них через `onChangeFiles`, когда пользователь выбирает файлы, когда `FileFieldTarget` кладёт в него файлы, когда пользователь очищает поле, и сообщает `[]`, когда сброс формы очищает поле.
- Бросок или вставка на `FileFieldTarget` записывает в поле принятые файлы и отправляет `input` и `change`; об остальных цель сообщает через свой `onRejectFiles`. Он следует `accept` и `multiple` у `FileField`: принимает файлы, которым соответствует `accept`, и ни одного, когда поле берёт один файл, а пришло несколько.
- `FileFieldClear` очищает поле, отправляет `input` и `change`, сообщает `[]` и переводит фокус на поле. Свой `onClick` выполняется первым; `event.preventDefault()` в нём оставляет файлы.
- Контролируемых `files` и `defaultFiles` нет, удаления одного файла тоже: нативное файловое поле можно только заполнить выбором пользователя или очистить. Файлы, которые пользователь убирает по одному, живут в вашем состоянии, см. [Паттерны](./patterns.md#вложения-которые-загружаются-сразу).

## Заметки по интеграции

- `name` на `FileFieldInput` отправляет файлы с формой; `new FormData(form).getAll(name)` возвращает их.
- Задайте кодировку форме, которая отправляет файлы на сервер: `<form method='post' encType='multipart/form-data'>`.
- Чтобы проверить файлы, читайте их в `onChangeFiles` и вызывайте `setCustomValidity` у поля через его `ref`: тогда форма блокирует отправку и показывает сообщение на поле, как у любого нативного поля.
- `formatFileSize(bytes, locale)` из `@vega-ui/i18n` форматирует размер для вашего списка, например `1.2 MB`.
