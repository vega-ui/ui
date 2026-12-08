# Ввод цвета

Обращайтесь к этой странице, когда продукт хранит цвет и главный выбор — между выбором из палитры, вводом hex и свободной правкой цвета.

## Быстрые правила выбора

- Используйте [ColorSwatchPicker](../components/color-swatch-picker/), когда пользователь выбирает из готовой палитры, например акцентный цвет в профиле или цвет метки.
- Используйте [ColorField](../components/color-field/) для одного цвета в поле формы: hex вводится с клавиатуры и при желании выбирается во всплывающем окне.
- Используйте [ColorPicker](../components/color-picker/), чтобы дать нескольким цветовым частям один цвет: область, слайдеры и пресеты.
- Используйте [ColorArea](../components/color-area/) для насыщенности и яркости одного тона, обычно вместе с [ColorSlider](../components/color-slider/) тона.
- Используйте [ColorSlider](../components/color-slider/) для одного канала, например непрозрачности оверлея или тона темы.
- Используйте [ColorSwatch](../components/color-swatch/), чтобы показать цвет без возможности его изменить.

## По форме данных

- Один цвет из палитры: [ColorSwatchPicker](../components/color-swatch-picker/)
- Несколько цветов из палитры: [ColorSwatchPicker](../components/color-swatch-picker/) с `multiple`
- Один свободный цвет в форме: [ColorField](../components/color-field/)
- Один свободный цвет с визуальной правкой: [ColorPicker](../components/color-picker/) с [ColorArea](../components/color-area/) и [ColorSlider](../components/color-slider/)
- Один канал: [ColorSlider](../components/color-slider/); число, вводимое вручную, идёт через [NumberField](../components/number-field/), как в паттерне [Прозрачность в процентах](../components/color-field/patterns.md#прозрачность-в-процентах)

## Частые ошибки выбора

- Не стройте свободный выбор цвета, когда дизайн-система допускает всего несколько цветов: палитра — это [ColorSwatchPicker](../components/color-swatch-picker/).
- Не используйте [ColorSwatch](../components/color-swatch/) как кнопку: он декоративный; образец, который можно выбрать, — это [ColorSwatchPickerItem](../components/color-swatch-picker/).
- Не используйте обычный [TextField](../components/text-field/) для hex: [ColorField](../components/color-field/) маскирует ввод, раскрывает `#f80` и отмечает неполный цвет как недопустимый.

## С чего начать

- Настройки профиля и темы: [ColorSwatchPicker](../components/color-swatch-picker/)
- Бренд и инструменты дизайна: [ColorField](../components/color-field/), [ColorPicker](../components/color-picker/)
- Оверлеи и непрозрачность: [ColorSlider](../components/color-slider/) с `channel="alpha"`
