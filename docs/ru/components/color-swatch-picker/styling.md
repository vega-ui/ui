# ColorSwatchPicker: стилизация

## Обзор

Корень — переносимая flex-строка образцов. Каждый `ColorSwatchPickerItem` — нативное поле с `appearance: none`, нарисованное образцом своего цвета поверх шахматной подложки, с кольцом своего цвета, когда отмечено. Его рисует `ColorSwatch asChild`, поэтому у него класс, размеры, `--color-swatch-br-ratio` и `data-empty` от `ColorSwatch`, и стиль образца, изменённый для `ColorSwatch`, меняет и пикер.

## Публичные CSS-переменные

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--color-swatch-br-ratio` | `ColorSwatchPickerItem` | Скругление углов как доля размера образца: радиус равен размеру, умноженному на коэффициент. `1`, по умолчанию, рисует круг; `0.25` — скруглённый квадрат. Задайте на корне, чтобы изменить все образцы. |
| `--color-swatch-color` | `ColorSwatchPickerItem` | Цвет образца, задаётся из его `value`. |
| `--color-swatch-size` | `ColorSwatchPickerItem` | Ширина и высота образца, задаётся на корне из его `size`. |
| `--color-swatch-checker` | `ColorSwatchPickerItem` | Цвет шахматной подложки под полупрозрачным цветом. |
| `--color-swatch-ring` | `ColorSwatchPickerItem` | Цвет кольца отмеченного образца: цвет образца, `--label-tertiary` у образца «без цвета», а при ошибке — цвет ошибки. |

## Переменные частей

- `ColorSwatchPicker`: `display: flex`, `flex-wrap: wrap` и `gap` в `--spacing-6`; задайте свой `gap` или сетку через `className` или `style`. У него есть `data-size`, и он задаёт для него `--color-swatch-size`; размеры образцов: `xs` 20px, `sm` 24px, `md` 32px, `lg` 40px и `xl` 48px.
- `ColorSwatchPickerItem`: переменные выше; `--color-swatch-size` он наследует от корня.

## Взаимодействие состояний и вариантов

- `:checked` рисует вокруг образца зазор цвета `--background-color` и кольцо цвета `--color-swatch-ring`.
- `:focus-visible` рисует контур фокуса снаружи кольца, поэтому у отмеченного образца в фокусе видны оба.
- `:disabled` приглушает образец через `opacity: var(--disabled-opacity)` и показывает курсор `not-allowed`.
- `data-empty` отмечает образец «без цвета», `value=''`: он рисует диагональную линию цвета `--label-tertiary` поверх `--background-color` вместо цвета, а его кольцо — `--label-tertiary`. Стилизуйте `[data-empty]`, чтобы рисовать его иначе.
- `aria-invalid='true'` или `:user-invalid` делают красным кольцо отмеченного образца и рисуют красную внутреннюю линию 2px на каждом неотмеченном, поэтому обязательный пикер без выбора тоже показывает ошибку. Ошибку всё равно показывайте текстом.

## Примеры

Скруглённые квадраты для всех образцов пикера:

```tsx
<ColorSwatchPicker name='label' aria-label='Цвет метки' style={{ '--color-swatch-br-ratio': 0.25 } as React.CSSProperties}>
  <ColorSwatchPickerItem value='#ff3b30' aria-label='Баг' />
  <ColorSwatchPickerItem value='#007aff' aria-label='Фича' />
</ColorSwatchPicker>
```

Та же переменная на `ColorSwatch` держит образец предпросмотра в той же форме. Полупрозрачные образцы в виде скруглённых квадратов — в [Пограничном случае](./examples.md#пограничный-случай).

## Не переопределяйте

- Не прячьте кольцо выбора и контур фокуса: это единственные признаки выбранного образца и образца в фокусе.
- Не задавайте `--color-swatch-color` сами; он берётся из `value`, а это значение отправляется и сравнивается.
- Не уменьшайте образцы меньше размера `xs` для сенсорных экранов.
