# ColorArea: API

## Пропсы корня

<!-- AUTO-GENERATED:ROOT_API:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `disabled` | `boolean` | — | Нет | Отключает оба input области. |
| `ref` | `Ref<HTMLDivElement>` | — | Нет | Ref на элемент области. |
| `value` | `string` | — | Нет | Контролируемый цвет: `#rrggbb` в нижнем регистре, как у нативного `<input type="color">`; `#rrggbbaa` с `alpha`, где нативное поле даёт `color(srgb r g b / a)`; или `color(display-p3 r g b)` с `colorSpace="display-p3"`; `''` — «без цвета». Игнорируется внутри `ColorPicker` или `ColorField`, чей цвет меняет часть. |
| `defaultValue` | `string` | `"#000000"` | Нет | Начальный цвет для неконтролируемого использования, в любом формате `value`. Игнорируется внутри `ColorPicker` или `ColorField`. |
| `onChangeValue` | `(value: string) => void` | — | Нет | Вызывается с цветом в формате `value`, когда его меняет часть. Внутри `ColorPicker` или `ColorField` используйте их `onChangeValue`. |
| `alpha` | `boolean` | `false` | Нет | Есть ли у цвета альфа-канал, как атрибут `alpha` нативного поля цвета. Игнорируется внутри `ColorPicker` или `ColorField`. |
| `colorSpace` | `ColorInputSpace` | `"limited-srgb"` | Нет | Цветовое пространство значения и каналов, как атрибут `colorspace` нативного поля цвета. Игнорируется внутри `ColorPicker` или `ColorField`. |

Также принимает все атрибуты `<div>`.
<!-- AUTO-GENERATED:ROOT_API:end -->

`value`, `defaultValue`, `onChangeValue`, `alpha` и `colorSpace` работают как у [`ColorPicker`](../color-picker/api.md) и только для области вне `ColorPicker`: значение — `#rrggbb` в нижнем регистре, `#rrggbbaa` с `alpha` или `color(display-p3 r g b)` с `colorSpace="display-p3"`; по умолчанию `defaultValue` — `'#000000'`, `alpha` — `false`, `colorSpace` — `'limited-srgb'`.

## Дочерние части

- `ColorAreaThumb`: видимая точка цвета.
- `ColorAreaInput`: визуально скрытый нативный input типа range для одной оси.

### `ColorAreaThumb`

<!-- AUTO-GENERATED:PART_API:ColorAreaThumb:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLDivElement>` | — | Нет | Ref на элемент бегунка. |

Также принимает все атрибуты `<div>`.
<!-- AUTO-GENERATED:PART_API:ColorAreaThumb:end -->

### `ColorAreaInput`

<!-- AUTO-GENERATED:PART_API:ColorAreaInput:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `axis` | `'x' \| 'y'` | — | Да | Ось, которую меняет input: `x` — насыщенность, `y` — яркость. |
| `ref` | `Ref<HTMLInputElement>` | — | Нет | Ref на нативный элемент `<input type="range">`. |

Также принимает все атрибуты `<input>`.
<!-- AUTO-GENERATED:PART_API:ColorAreaInput:end -->

`type`, `min`, `max`, `step`, `value` и `defaultValue` принадлежат области: input всегда `range` от `0` до `100` с шагом `1`.

## Типы

- `ColorAreaProps`
- `ColorAreaThumbProps`
- `ColorAreaInputProps`

## Модель состояния

- Внутри `ColorPicker` область читает и меняет цвет пикера; вне его хранит собственный цвет через `value`, `defaultValue` и `onChangeValue`. Значение — `#rrggbb` в нижнем регистре, как у нативного `<input type="color">`, или `#rrggbbaa` с `alpha`, где нативное поле даёт `color(srgb r g b / a)`.
- Область меняет два канала цвета: насыщенность по горизонтали, от `0` в начале до `100` в конце, и яркость вверх, от `0` внизу до `100` вверху. Тон и альфа остаются; фон — квадрат тона.
- `ColorAreaInput axis='x'` хранит насыщенность, а `axis='y'` — яркость, в целых процентах от `0` до `100`. Изменение одной оси округляет до целого процента и другую.
- Нажатие основной кнопкой переносит цвет в точку и фокусирует input насыщенности; перетаскивание следует за указателем, в том числе за пределами области, ограничиваясь её краями. В раскладке справа налево насыщенность растёт влево.
- Стрелки, Page Up, Page Down, Home и End работают на любом из input; см. [Доступность](./accessibility.md#поведение-клавиатуры). Значение, которое вспомогательная технология задаёт input, меняет его ось.
- Как у нативного range, перетаскивание вызывает на input `input` при каждом сдвиге и `change` один раз после отпускания указателя, только на тех input, чья ось сдвинулась; клавиша вызывает оба события на каждом шаге.
- Корень получает inline-стили `--color-area-x` и `--color-area-y` — точку в долях от `0` до `1`, `--color-area-hue` — чистый тон и `--color-area-color` — цвет; их используют `ColorAreaThumb` и ваш CSS.
- `disabled` отключает оба input и указатель; `disabled` на одном `ColorAreaInput` переопределяет его для этого input.
- Input отправляют свой процент под `name`, если вы его зададите; чтобы отправить цвет, сохраните его из `onChangeValue` и отрендерите свой скрытый input, как в разделе [Форма/интеграция](./examples.md#формаинтеграция).
