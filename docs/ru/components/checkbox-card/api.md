# CheckboxCard: API

## API корня


<!-- AUTO-GENERATED:ROOT_API:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `orientation` | `CheckboxCardOrientation` | `'vertical'` | Нет | Определяет направление раскладки содержимого карточки. |
| `variant` | `CheckboxVariant` | `'primary'` | Нет | Вариант, управляющий визуальным стилем карточки-чекбокса. Обычно используется для переключения между брендовой и нейтральной темами. |
| `asChild` | `boolean` | — | Нет | Если true, рендерит триггер как дочерний элемент через `Slot`. Это позволяет собственным обёрткам (например, `<a>`, `<div>`) наследовать поведение. |
| `ref` | `Ref<HTMLElement>` | — | Нет | Ref, передаваемый на корневой элемент карточки (`<article>` или дочерний элемент при `asChild`). Полезен для измерений DOM, прокрутки или императивной логики. |
| `size` | `CardSize` | `'md'` | Нет | Задаёт размер карточки. Влияет на отступы, размер шрифта и, возможно, поведение раскладки. |

Также принимает все HTML-атрибуты.
<!-- AUTO-GENERATED:ROOT_API:end -->

## API дочерних частей

## `CheckboxCardContent`

Основная обёртка содержимого для заголовка и описания.

<!-- AUTO-GENERATED:PART_API:CheckboxCardContent:start -->
Также принимает все атрибуты `<span>`.
<!-- AUTO-GENERATED:PART_API:CheckboxCardContent:end -->

## `CheckboxCardTitle`

Короткая основная подпись.

<!-- AUTO-GENERATED:PART_API:CheckboxCardTitle:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `textStyle` | `TextStyle` | — | Нет | Стиль текста из темы: размер, межстрочный интервал, насыщенность и трекинг. Без него текст наследует их от родителя. |
| `asChild` | `boolean` | — | Нет | Если true, рендерит текст как дочерний компонент через `Slot`. Полезно для совместимости с нативными элементами или другими компонентами. |
| `ref` | `Ref<HTMLSpanElement>` | — | Нет | Ref на нижележащий `<span>` или элемент в слоте. Полезен для измерений, фокуса или работы с DOM. |

Также принимает все атрибуты `<span>`.
<!-- AUTO-GENERATED:PART_API:CheckboxCardTitle:end -->

## `CheckboxCardDescription`

Поясняющий текст под заголовком.

<!-- AUTO-GENERATED:PART_API:CheckboxCardDescription:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `textStyle` | `TextStyle` | — | Нет | Стиль текста из темы: размер, межстрочный интервал, насыщенность и трекинг. Без него текст наследует их от родителя. |
| `asChild` | `boolean` | — | Нет | Если true, рендерит текст как дочерний компонент через `Slot`. Полезно для совместимости с нативными элементами или другими компонентами. |
| `ref` | `Ref<HTMLSpanElement>` | — | Нет | Ref на нижележащий `<span>` или элемент в слоте. Полезен для измерений, фокуса или работы с DOM. |

Также принимает все атрибуты `<span>`.
<!-- AUTO-GENERATED:PART_API:CheckboxCardDescription:end -->

## `CheckboxCardControl`

Визуальная область контрола для чекбокса.

<!-- AUTO-GENERATED:PART_API:CheckboxCardControl:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLSpanElement>` | — | Нет | Ref на `<span>`, который держит чекбокс внутри метки карточки. |
| `size` | `CheckboxSize` | — | Нет | Размер чекбокса и его визуального маркера. Без него чекбокс берёт наследуемый `--checkbox-size` из `CheckboxCard`, а иначе размер `md`. |
| `variant` | `CheckboxVariant` | — | Нет | Визуальный вариант чекбокса для переключения темы или контекста. Без него чекбокс берёт наследуемые цвета `--checkbox-checked-*` из `CheckboxCard`, а иначе цвета `primary`. |

Также принимает все атрибуты `<span>`.
<!-- AUTO-GENERATED:PART_API:CheckboxCardControl:end -->

## `CheckboxCardControlInput`

Нативный чекбокс. Отмеченное состояние задаётся здесь: `checked`, `defaultChecked`, `onChange`, `disabled` и `indeterminate`.

<!-- AUTO-GENERATED:PART_API:CheckboxCardControlInput:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `indeterminate` | `boolean` | — | Нет | Задаёт нативное свойство `indeterminate` поля. Часто используется, когда выбраны только некоторые вложенные элементы. У него нет HTML-атрибута, поэтому оно применяется императивно. |
| `ref` | `Ref<HTMLInputElement>` | — | Нет | Необязательный `ref` даёт прямой доступ к нижележащему элементу `<input type="checkbox">` для сложных сценариев, например управления фокусом или императивной проверки состояния. |

Также принимает все атрибуты `<input>`.
<!-- AUTO-GENERATED:PART_API:CheckboxCardControlInput:end -->

## Части из `Checkbox`

`CheckboxIndicator`, `CheckboxCheckedIcon` и `CheckboxIndeterminateIcon` внутри `CheckboxCardControl` — части [Checkbox](../checkbox/api.md) с теми же пропсами. Своих иконок у частей-иконок нет: передайте галочку и минус дочерними элементами, например `<CheckIcon strokeWidth={4} />` и `<MinusIcon strokeWidth={4} />` из любого набора иконок.

## Типы

| Тип | Определение | Примечания |
| --- | --- | --- |
| `CheckboxCardProps` | тип пропсов корня | Расширяет пропсы `Card`. |
| `CheckboxCardContentProps` | пропсы содержимого | Пропсы обёртки раскладки. |
| `CheckboxCardTitleProps` | пропсы заголовка | Пропсы `Text` на `<span>`. |
| `CheckboxCardDescriptionProps` | пропсы описания | Пропсы вторичного текста. |
| `CheckboxCardControlProps` | пропсы контрола | Пропсы обёртки контрола. |

## Модель состояния

- Отмеченное состояние живёт на `CheckboxCardControlInput`, как у нативного чекбокса: неконтролируемое через `defaultChecked`, контролируемое через `checked` и `onChange`.
- `indeterminate` на `CheckboxCardControlInput` — визуальное и семантическое смешанное состояние поверх поведения чекбокса.
- У корня есть `data-size` и `data-variant`. `CheckboxCardTitle` и `CheckboxCardDescription` наследуют размер текста через пользовательские свойства; чекбокс `CheckboxCardControl` наследует `--checkbox-size` и цвета `--checkbox-checked-*`. Размеры карточки `sm` и `md` дают ему размер чекбокса `md`, а `lg` — `lg`. `size` или `variant` на `CheckboxCardControl` важнее карточки.

## Заметки по интеграции

- Задайте `CheckboxCardControlInput` атрибут `name`, если важна нативная отправка формы.
- Для групп с выбором одного варианта предпочитайте `Radio` или `SegmentedControl`.
- Оставляйте всю карточку подписанной областью клика, а не сужайте взаимодействие до крошечного контрола.
