# Checkbox: API

## Пропсы корня


<!-- AUTO-GENERATED:ROOT_API:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `variant` | `CheckboxVariant` | — | Нет | Визуальный вариант чекбокса для переключения темы или контекста. Без него чекбокс берёт наследуемые цвета `--checkbox-checked-*` из `CheckboxCard`, а иначе цвета `primary`. |
| `size` | `CheckboxSize` | — | Нет | Размер чекбокса и его визуального маркера. Без него чекбокс берёт наследуемый `--checkbox-size` из `CheckboxCard`, а иначе размер `md`. |
| `ref` | `Ref<HTMLLabelElement>` | — | Нет | Ref на нативный элемент label или, с `asChild`, на дочерний элемент. |
| `asChild` | `boolean` | — | Нет | Рендерит чекбокс как его единственный дочерний элемент вместо `<label>` — для чекбокса внутри другой метки. |

Также принимает все атрибуты `<label>`.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Дочерние части

- `CheckboxInput`: нативный `<input type="checkbox">`. Принимает `checked`, `defaultChecked`, `onChange`, `disabled`, `name`, `value` и `indeterminate`.
- `CheckboxIndicator`: видимая поверхность чекбокса.
- `CheckboxCheckedIcon`: необязательная иконка отмеченного состояния; передайте галочку дочерним элементом.
- `CheckboxIndeterminateIcon`: необязательная иконка неопределённого состояния; передайте минус дочерним элементом.

### `CheckboxInput`

<!-- AUTO-GENERATED:PART_API:CheckboxInput:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `indeterminate` | `boolean` | — | Нет | Задаёт нативное свойство `indeterminate` поля. Часто используется, когда выбраны только некоторые вложенные элементы. У него нет HTML-атрибута, поэтому оно применяется императивно. |
| `ref` | `Ref<HTMLInputElement>` | — | Нет | Необязательный `ref` даёт прямой доступ к нижележащему элементу `<input type="checkbox">` для сложных сценариев, например управления фокусом или императивной проверки состояния. |

Также принимает все атрибуты `<input>`.
<!-- AUTO-GENERATED:PART_API:CheckboxInput:end -->

### `CheckboxIndicator`

<!-- AUTO-GENERATED:PART_API:CheckboxIndicator:start -->
Также принимает все атрибуты `<span>`.
<!-- AUTO-GENERATED:PART_API:CheckboxIndicator:end -->

### `CheckboxCheckedIcon`

<!-- AUTO-GENERATED:PART_API:CheckboxCheckedIcon:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `size` | `IconSize` | — | Нет | Предопределённый токен размера иконки. Может быть переопределён явными шириной и высотой. |
| `ref` | `Ref<SVGSVGElement>` | — | Нет | Ref на SVG-элемент |
| `strokeWidth` | `number` | — | Нет | Толщина обводки линий и фигур SVG (в px или pt). |
| `children` | `ReactNode` | — | Да | Содержимое иконки. Принимает: иконки из `@vega-ui/icons`; собственный встроенный SVG; компоненты иконок сторонних библиотек (например, Lucide, Tabler) |

Также принимает все HTML-атрибуты.
<!-- AUTO-GENERATED:PART_API:CheckboxCheckedIcon:end -->

### `CheckboxIndeterminateIcon`

<!-- AUTO-GENERATED:PART_API:CheckboxIndeterminateIcon:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `size` | `IconSize` | — | Нет | Предопределённый токен размера иконки. Может быть переопределён явными шириной и высотой. |
| `ref` | `Ref<SVGSVGElement>` | — | Нет | Ref на SVG-элемент |
| `strokeWidth` | `number` | — | Нет | Толщина обводки линий и фигур SVG (в px или pt). |
| `children` | `ReactNode` | — | Да | Содержимое иконки. Принимает: иконки из `@vega-ui/icons`; собственный встроенный SVG; компоненты иконок сторонних библиотек (например, Lucide, Tabler) |

Также принимает все HTML-атрибуты.
<!-- AUTO-GENERATED:PART_API:CheckboxIndeterminateIcon:end -->

## Типы

- `CheckboxProps`
- `CheckboxInputProps`
- `CheckboxIndicatorProps`
- `CheckboxCheckedIconProps`
- `CheckboxIndeterminateIconProps`
- `CheckboxVariant`
- `CheckboxSize`

## Модель состояния

- Состояние отметки живёт на `CheckboxInput`, как у нативного чекбокса: неконтролируемое через `defaultChecked`, контролируемое через `checked` и `onChange`.
- `indeterminate` на `CheckboxInput` задаёт нативное свойство `indeterminate`. Обычно это визуальное состояние частичного выбора.
- `Checkbox` отвечает только за `size` и `variant` и отражает их в `data-size` и `data-variant`, когда они переданы; части наследуют размер через `--checkbox-size`. Без них чекбокс следует окружающему `CheckboxCard` через `--checkbox-size` и цвета `--checkbox-checked-*`, а иначе он `md` и `primary`.
