# ColorField: стилизация

## Обзор

Стилизация `ColorField` делится между унаследованной поверхностью `TextField`, цветовыми частями в поповере и небольшим локальным контрактом `ColorFieldTrigger` — так же, как у `DateField` и `MonthField`.

## Публичные CSS-переменные

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--button-size` | `ColorFieldTrigger` | Выравнивает триггер по высоте поля. |
| `--button-padding-inline`, `--button-font-size`, `--button-line-height` | `ColorFieldTrigger` | Отступы, размер шрифта и высота строки по размеру поля; корень `TextField` задаёт их вместе с `--button-size`, а `size` на триггере задаёт свои. |
| `--button-color` | `ColorFieldTrigger` | Цвет иконки триггера. |
| `--button-background-color` | `ColorFieldTrigger` | Фон триггера в покое, прозрачный. |
| `--button-background-color-hover` | `ColorFieldTrigger` | Фон триггера при наведении. |
| `--button-color-hover` | `ColorFieldTrigger` | Цвет иконки триггера при наведении. |
| `--button-color-active` | `ColorFieldTrigger` | Цвет иконки триггера при нажатии. |
| `--button-background-color-active` | `ColorFieldTrigger` | Фон триггера при нажатии. |

## Переменные частей

- `ColorField`: наследует вид поля от `TextField`.
- `ColorFieldInput`: использует ту же поверхность и оформление текста, что и другие текстовые поля.
- `ColorFieldTrigger`: прозрачная вторичная `Button`, чьи локальные переменные ссылаются на токены темы, такие как `--text-color` и `--fills-quaternary-strong`. Её размер следует за `size` поля через унаследованные свойства `--input-*`.
- Цветовые части в поповере следуют своим контрактам; см. [стилизацию ColorArea](../color-area/styling.md) и [ColorSwatch](../color-swatch/index.md).

## Взаимодействие состояний и вариантов

- `size` на корне задаёт размер input и триггера; размер `ColorSwatch` в триггере задаётся его собственным `size`, `xs` для квадратного триггера.
- `disabled` приглушает и input, и триггер.
- Вид ошибки следует за `aria-invalid='true'`, `:user-invalid` или `[data-user-edited]:invalid` на `ColorFieldInput`. В своём CSS сочетайте `:user-invalid` с `[data-user-edited]:invalid`, как описано в [стилизации DateField](../date-field/styling.md#взаимодействие-состояний-и-вариантов).

## Примеры

Содержимое `ColorFieldTrigger` — его children, поэтому подойдёт `ColorSwatch`, иконка или текст; с `square` кнопка сохраняет размер и состояния, а `aria-label` — имя. Раскладку поповера собирайте своей сеткой и токенами отступов, как в [минимальной композиции](./index.md#минимальная-композиция).

## Не переопределяйте

- Не задавайте триггеру цвета, скрывающие состояния фокуса или ошибки.
- Не перестилизуйте цветовые части здесь; используйте их собственные контракты.
- Не заменяйте семантические токены темы сырыми значениями палитры в переопределениях на уровне поля.
