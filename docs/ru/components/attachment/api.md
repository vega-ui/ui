# Attachment: API

## API корня

<!-- AUTO-GENERATED:ROOT_API:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | — | Нет | Делает вложением своего единственного ребёнка вместо `div`, например `li` в списке вложений или `a`, скачивающую файл. |
| `ref` | `Ref<HTMLDivElement>` | — | Нет | Ref на элемент вложения. |

Также принимает все атрибуты `<div>`.
<!-- AUTO-GENERATED:ROOT_API:end -->

## API дочерних частей

### `AttachmentThumbnail`

<!-- AUTO-GENERATED:PART_API:AttachmentThumbnail:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `file` | `Blob \| null` | — | Нет | Файл для показа. Изображение рисуется из object URL, который отзывается при смене файла или размонтировании миниатюры; любой другой файл показывает children. |
| `src` | `string` | — | Нет | URL изображения файла на сервере, например его миниатюры. Занимает место `file`. |
| `ref` | `Ref<HTMLSpanElement>` | — | Нет | Ref на элемент миниатюры. |

Также принимает все атрибуты `<span>`.
<!-- AUTO-GENERATED:PART_API:AttachmentThumbnail:end -->

## Хуки

- `useObjectUrl(blob)` из `@vega-ui/hooks` возвращает object URL файла или blob после первого рендера и отзывает его при смене blob или размонтировании компонента. Его использует `AttachmentThumbnail`; вызовите его сами, чтобы показать тот же файл в другом месте, например в диалоге.

## Типы

- `AttachmentProps`
- `AttachmentThumbnailProps`

## Модель состояния

- Ни у одной части нет состояния. Превью вычисляет изображение из `file` или `src` при каждом рендере.
- `AttachmentThumbnail` ставит `data-image`, пока рисует изображение, и тогда скрывает детей.
- Прогресс загрузки, ошибка, удаление и повтор живут в вашем состоянии; строка показывает их через `aria-busy`, `aria-invalid` и ваше содержимое.

## Заметки по интеграции

- Размер файла: `formatFileSize(bytes, locale)` из `@vega-ui/i18n`.
- Прогресс: `Progress` с `aria-label`.
- Файлы от пользователя: `onChangeFiles` у `FileField` и `onAcceptFiles` у `FileTarget`.
