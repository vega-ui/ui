# WheelPicker: стилизация

## Обзор

Колонки изгибаются в один барабан: каждая опция лежит на грани, которая отворачивается от полосы, уменьшается с расстоянием и тает к краям. Где браузер умеет анимации от прокрутки, каждая грань поворачивается и тает на композиторе, поэтому барабан успевает за быстрым свайпом; в остальных браузерах позицию пишет обработчик прокрутки. Нажатие или клавиша прокручивают колонку к опции за `--wheel-picker-duration` с `--wheel-picker-easing`. Геометрия выводится из высоты строки, числа строк и глубины: поменяйте их, и барабан подстроится; его край всегда совпадает с краем колонки.

## Публичные CSS-переменные

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--wheel-picker-row-size` | `WheelPicker` | Высота одной строки и полосы, её задаёт `size`. |
| `--wheel-picker-rows` | `WheelPicker` | Число видимых строк; его задаёт `rows`. |
| `--wheel-picker-depth` | `WheelPicker` | Расстояние до зрителя в радиусах барабана, по умолчанию `2`: меньшее число изгибает колесо сильнее, большее — делает его площе. |
| `--wheel-picker-duration` | `WheelPicker` | Длительность поворота к опции, которую пользователь нажал или выбрал клавишей, по умолчанию `--duration-spring`. |
| `--wheel-picker-easing` | `WheelPicker` | Плавность этого поворота, по умолчанию `--ease-smooth`. |
| `--wheel-picker-band-color` | `WheelPicker` | Фон полосы выбора. |
| `--wheel-picker-band-radius` | `WheelPicker` | Радиус углов полосы и кольца фокуса колонки. |

## Переменные на уровне частей

- `WheelPicker` задаёт шрифт опций по `size`: `font-size` и `color` на нём меняют все колонки.
- `WheelPickerColumn` не уже `3em` и не уже своей самой широкой опции; для текстовых опций задайте ей `min-inline-size`.
- `WheelPickerOption` центрирует свою `WheelPickerFace` и держит её в одну строку; текст стилизуйте через `className` или `style` на грани.

## Взаимодействие состояний и вариантов

- `[data-size]` на `WheelPicker` задаёт высоту строки и текст: строки `sm` 32px, `md` 38px и `lg` 44px из `--control-<size>-size`, с текстом из `--control-<size>-font-size` и `--control-<size>-line-height`, как у полей того же размера. Без `size` у `WheelPicker` нет `data-size`, и он берёт `--input-size`, `--input-font-size` и `--input-line-height` из `TextField` вокруг него, например поля TimeField, в поповере которого он лежит, а вне поля — значения `md`.
- `[data-disabled]` на опции приглушает её через `opacity: var(--disabled-opacity)`. Отключённая колонка приглушается целиком и задаёт `--disabled-opacity: 1` внутри, поэтому её опции не приглушаются дважды.
- `[aria-disabled='true']` на колонке приглушает все её опции; `[aria-disabled='true']` и `[aria-readonly='true']` не дают колонке прокручиваться.
- `:focus-visible` на колонке рисует вокруг неё кольцо фокуса.

## Примеры

Передайте `className='strongBand'` в `WheelPicker`, чтобы полоса стала заметнее; для строк пониже передайте `size='sm'`:

<!-- example: wheel-picker/styling-examples.css -->
```css
.strongBand {
  --wheel-picker-band-color: var(--fills-primary);
  --wheel-picker-band-radius: var(--radius-2);
}
```
<!-- /example -->

## Что не переопределять

- Не задавайте `WheelPickerOption` и `WheelPickerFace` `transform`, `opacity` и `animation`: барабан несёт грань, а колонка измеряет строки.
- Не делайте строки разной высоты: снаппинг и цилиндр считают в строках `--wheel-picker-row-size`.
- Не прячьте полосу: это единственный признак выбранной строки.
