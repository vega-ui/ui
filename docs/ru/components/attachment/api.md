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
| `ref` | `Ref<HTMLSpanElement>` | — | Нет | Ref на элемент миниатюры. |

Также принимает все атрибуты `<span>`.
<!-- AUTO-GENERATED:PART_API:AttachmentThumbnail:end -->

### `AttachmentImage`

<!-- AUTO-GENERATED:PART_API:AttachmentImage:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `file` | `Blob \| null` | — | Нет | Файл для показа. Файл-изображение рисуется из object URL, который отзывается при смене файла или размонтировании изображения; любой другой файл ничего не рисует. |
| `src` | `string` | — | Нет | URL изображения файла на сервере, например его миниатюры. Занимает место `file`. |
| `ref` | `Ref<HTMLImageElement>` | — | Нет | Ref, передаваемый нативному элементу `<img>`. |

Также принимает все атрибуты `<img>`.
<!-- AUTO-GENERATED:PART_API:AttachmentImage:end -->

## Хуки

- `useObjectUrl(blob)` из `@vega-ui/hooks` возвращает object URL файла или blob после первого рендера и отзывает его при смене blob или размонтировании компонента. Его использует `AttachmentImage`; вызовите его сами, чтобы показать тот же файл в другом месте, например в диалоге.

## Типы

- `AttachmentProps`
- `AttachmentThumbnailProps`
- `AttachmentImageProps`

## Модель состояния

- У `Attachment` и `AttachmentThumbnail` нет состояния.
- `AttachmentImage` следит за загрузкой изображения: `data-status` равен `initial`, пока оно не загрузилось, затем `loaded`, или `error`, если загрузка не удалась. Новый `file` или `src` начинает снова с `initial`.
- Прогресс загрузки, ошибка, удаление и повтор живут в вашем состоянии; строка показывает их через `aria-busy`, `aria-invalid` и ваше содержимое.

## Заметки по интеграции

- Размер файла: `formatFileSize(bytes, locale)` из `@vega-ui/i18n`.
- Прогресс: `Progress` с `aria-label`.
- Файлы от пользователя: `onChangeFiles` у `FileField` и `onAcceptFiles` у `FileTarget`.
