# ColorArea: стилизация

## Обзор

Корень рисует квадрат из трёх слоёв: чёрного градиента вверх, белого градиента по горизонтали и `--color-area-hue`. `ColorAreaThumb` — кольцо, залитое `--color-area-color`, в точке `--color-area-x` и `--color-area-y`. `ColorAreaInput` визуально скрыты.

## Публичные CSS-переменные

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--color-area-size` | `ColorArea` | Ширина области; высота следует за ней через `aspect-ratio: 1`. По умолчанию `192px`. |
| `--color-area-thumb-size` | `ColorAreaThumb` | Диаметр бегунка. По умолчанию `var(--spacing-10)`. |
| `--color-area-hue` | `ColorArea` | Чистый тон под градиентами. Задаётся областью inline. |
| `--color-area-color` | `ColorArea`, `ColorAreaThumb` | Текущий цвет. Задаётся областью inline. |
| `--color-area-x` | `ColorArea`, `ColorAreaThumb` | Насыщенность как доля от `0` до `1`. Задаётся областью inline. |
| `--color-area-y` | `ColorArea`, `ColorAreaThumb` | Яркость как доля от `0` до `1`. Задаётся областью inline. |

## Переменные частей

- `ColorArea`: `data-color-area` для ваших селекторов; `border-radius: var(--radius-3)` и внутреннее кольцо `--separator-non-opaque`. В раскладке справа налево белый градиент идёт влево.
- `ColorAreaThumb`: позиционируется через `inset-inline-start` и `bottom` из `--color-area-x` и `--color-area-y`, с внутренним кольцом `--color-white` и внешним `--separator-non-opaque`, которые оставляют его заметным на любом цвете.
- `ColorAreaInput`: визуально скрыт через `clip-path`; не стилизуйте его.

## Взаимодействие состояний и вариантов

- Пока её input отключены, через `disabled` или отключённый `<fieldset>`, область становится серой через `filter: grayscale(1)` и приглушается через `opacity: var(--disabled-opacity)`; выбирайте её селектором `[data-color-area]:has(input:disabled)`. Нажатия игнорируются и без CSS.
- `[data-color-area]:has(input:focus-visible)` добавляет бегунку обводку `--focus-color`.
- `width` или `inline-size` на корне переопределяют `--color-area-size`; для прямоугольника задайте и `width`, и `height`.

## Примеры

Растяните область на колонку через `style={{ width: '100%' }}` или задайте `--color-area-size` в классе для фиксированного размера. Свой бегунок может использовать `--color-area-x`, `--color-area-y` и `--color-area-color` корня в вашем CSS.

## Не переопределяйте

- `--color-area-hue`, `--color-area-color`, `--color-area-x` и `--color-area-y`: область задаёт их inline при каждом изменении.
- `background` корня: градиенты и есть пикер.
- Обводку фокуса бегунка: это единственный видимый фокус области.
