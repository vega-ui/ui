# AvatarStack: API

## Пропсы корня

<!-- AUTO-GENERATED:ROOT_API:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLDivElement>` | — | Нет | Ref, передаваемый на корневой элемент `div` стопки аватаров. Полезен для прямого доступа к DOM (например, чтобы измерить ширину или подключить слушатели). |
| `size` | `AvatarStackSize` | `'md'` | Нет | Размер всех аватаров в стопке. Обеспечивает единый размер всех элементов. |
| `variant` | `AvatarStackVariant` | `'primary'` | Нет | Вариант для всех аватаров стопки. Применяет единый визуальный стиль (например, `primary`, `secondary`). |

Также принимает все атрибуты `<div>`.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Дочерние части

- `AvatarStackItem`: аватар, учитывающий стопку.

### `AvatarStackItem`

<!-- AUTO-GENERATED:PART_API:AvatarStackItem:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLSpanElement>` | — | Нет | Ref, передаваемый на корневой элемент `span` аватара. Даёт доступ к DOM-узлу, например для фокуса или измерений. |
| `size` | `AvatarSize` | — | Нет | Определяет размер аватара. Влияет и на контейнер, и на вложенное содержимое (изображение, инициалы и т. д.). Без него аватар берёт наследуемый `--avatar-size` из `AvatarStack`, а иначе размер `md`. |
| `variant` | `AvatarVariant` | — | Нет | Визуальный вариант аватара. Позволяет различать роли, типы или контексты. 'primary': визуальный стиль по умолчанию; 'secondary': альтернативный или менее заметный стиль. Без него аватар берёт наследуемые `--avatar-background-color` и `--avatar-color` из `AvatarStack`, а иначе цвета `primary`. |

Также принимает все атрибуты `<span>`.
<!-- AUTO-GENERATED:PART_API:AvatarStackItem:end -->

## Типы

- `AvatarStackProps`
- `AvatarStackItemProps`
- `AvatarStackSize`
- `AvatarStackVariant`

## Модель состояния

- У `AvatarStack` нет контролируемого состояния.
- У корня есть `data-size` и `data-variant`, и он задаёт элементам `--avatar-size`, `--avatar-background-color` и `--avatar-color`. `size` или `variant` на `AvatarStackItem` важнее стека.
