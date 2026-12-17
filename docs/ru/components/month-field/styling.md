# MonthField: стилизация

## Обзор

Стилизация `MonthField` делится между унаследованной поверхностью `TextField`, календарём `Calendar` в поповере и небольшим локальным контрактом `MonthFieldTrigger` — так же, как у `DateField`.

## Публичные CSS-переменные

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--button-size` | `MonthFieldTrigger` | Выравнивает триггер по высоте поля. |
| `--button-padding-inline`, `--button-font-size`, `--button-line-height` | `MonthFieldTrigger` | Отступы, размер шрифта и высота строки по размеру поля; корень `TextField` задаёт их вместе с `--button-size`, а `size` на триггере задаёт свои. |
| `--button-color` | `MonthFieldTrigger` | Цвет иконки триггера. |
| `--button-background-color-hover` | `MonthFieldTrigger` | Фон триггера при наведении. |
| `--button-color-hover` | `MonthFieldTrigger` | Цвет иконки триггера при наведении. |
| `--button-color-active` | `MonthFieldTrigger` | Цвет иконки триггера при нажатии. |
| `--button-background-color-active` | `MonthFieldTrigger` | Фон триггера при нажатии. |

## Переменные частей

- `MonthField`: наследует вид поля от `TextField`.
- `MonthFieldInput`: использует ту же поверхность и оформление текста, что и другие текстовые поля.
- `MonthFieldTrigger`: прозрачная вторичная `Button`, чьи локальные переменные ссылаются на токены темы, такие как `--text-color` и `--fills-quaternary-strong`.
- `MonthFieldCalendar`: следует контрактам стилизации `Calendar` и `Popover`. При гранулярности месяца `CalendarMonths` стоит в потоке, а не поверх дней.

## Взаимодействие состояний и вариантов

- `size` на корне задаёт и размер `MonthFieldCalendar` по той же шкале; `size` на календаре его переопределяет.
- `disabled` приглушает и input, и триггер.
- Вид ошибки следует за `aria-invalid='true'`, `:user-invalid` или `[data-user-edited]:invalid` на `MonthFieldInput`. В своём CSS сочетайте `:user-invalid` с `[data-user-edited]:invalid`, как описано в [стилизации DateField](../date-field/styling.md#взаимодействие-состояний-и-вариантов).

## Примеры

Иконка `MonthFieldTrigger` — его children, поэтому подойдёт любая; с `square` кнопка сохраняет размер и состояния, а `aria-label` — имя. Ячейки календаря стилизуются через `Calendar`; см. [стилизацию Calendar](../calendar/styling.md).

## Не переопределяйте

- Не задавайте триггеру цвета, скрывающие состояния фокуса или ошибки.
- Не перестилизуйте календарь здесь; для этого слоя используйте контракты `Calendar` или `Popover`.
- Не заменяйте семантические токены темы сырыми значениями палитры в переопределениях на уровне поля.
