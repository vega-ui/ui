# ContextMenu: стилизация

## Обзор

У `ContextMenuTrigger` нет своего вида: стилизуйте область как любой элемент. `MenuContent` и его пункты выглядят так же, как в [Menu](../menu/styling.md). В контекстном меню левый верхний угол `MenuContent`, а на странице с письмом справа налево — правый верхний, стоит в точке и немного заходит на неё, чтобы указатель оказался в отступе меню рядом с первым пунктом: над меню, но не над пунктом; у краёв окна меню переворачивается вверх или к началу строки. Оно появляется плавно, но без увеличения, как в `Menu`, потому что перевёрнутое меню росло бы не из того угла, и плавно исчезает при закрытии.

## Публичные CSS-переменные

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--menu-item-size` | `MenuContent`, пункты | Минимальная высота пункта; `size` задаёт её на содержимом. От неё зависит радиус скругления пунктов и содержимого. |
| `--menu-item-font-size`, `--menu-item-line-height` | `MenuContent`, пункты | Шрифт пункта; их задаёт `size` на содержимом. |
| `--menu-item-indicator-size` | `MenuContent`, `MenuItemIndicator` | Размер индикатора без собственного `size`; его задаёт `size` на содержимом. |
| `--menu-max-height` | `MenuContent` | Максимальная высота меню, после которой пункты прокручиваются; 320px, если не задана. |
| `--surface-floating-base` | `MenuContent` | Цвет поверхности меню, стекла поверх содержимого под ним. |
| `--surface-floating-veil` | `MenuContent` | Какую долю цвета поверхности сохраняет стекло, `80%`; `100%` при `prefers-reduced-transparency: reduce`; смотрите [плавающие поверхности](../../styling/themes.md#плавающие-поверхности). |
| `--surface-floating-backdrop` | `MenuContent` | Размытие содержимого под ним, `blur(16px)`; `none` при `prefers-reduced-transparency: reduce`. |
| `--menu-item-background-color` | пункты | Фон пункта в покое; по умолчанию прозрачный. |
| `--menu-item-background-color-focus` | пункты | Фон пункта в фокусе. |
| `--menu-item-background-color-active` | пункты | Фон пункта, пока его нажимают. |
| `--duration-exit` | `MenuContent` | Длительность появления и исчезновения меню. |

## Переменные на уровне частей

- `ContextMenuTrigger`: только `-webkit-touch-callout: none`, чтобы iOS не показывала выноску при долгом нажатии; раскладка, размер и вид — ваши.
- `MenuContent`, пункты, группы и `MenuItemIndicator`: как в [Menu](../menu/styling.md#переменные-на-уровне-частей).

## Взаимодействие состояний и вариантов

- `data-open` отмечает область, пока её меню показано; стилизуйте по нему область с открытым меню.
- `data-side="point"` отмечает `MenuContent`, который открывается в точке.
- `:focus`, `:active`, `[aria-disabled="true"]` и `[aria-checked="true"]` у пунктов, а также `data-size` у содержимого работают как в `Menu`.
- `:popover-open` у содержимого срабатывает, пока меню показано.

## Примеры

Передайте `className='fileRow'` в `ContextMenuTrigger`, чтобы отметить строку с открытым меню, и `className='boardMenu'` в `MenuContent`, чтобы пункты стали ниже, а меню — короче:

<!-- example: context-menu/styling-examples.css -->
```css
.fileRow[data-open] {
  background: var(--fills-secondary);
  border-color: var(--color-primary-500);
}

.boardMenu[role='menu'] {
  --menu-item-size: 28px;
  --menu-max-height: 240px;
}
```
<!-- /example -->

## Что не переопределять

- Не задавайте `display` у `MenuContent`: закрытое меню скрыто через `display: none`, и ваш `display` оставит его на экране после закрытия.
- Не задавайте `inset`, `margin` или `position-area` у `MenuContent`: они ставят меню в точку и переворачивают его у краёв окна.
- Не убирайте фон фокуса у пунктов: пока по меню ходят с клавиатуры, только он показывает текущий пункт.
- Не возвращайте области `-webkit-touch-callout`: iOS покажет свою выноску поверх меню при долгом нажатии.
