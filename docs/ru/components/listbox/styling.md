# Listbox: стилизация

## Обзор

У `Listbox` две собственные переменные: для скругления и для промежутка между вариантами. Список — простая прокручиваемая поверхность на глобальных токенах, а его строки — элементы [Option](../option/), которые стилизуются переменными `--option-*`. Высота, ширина и рамка задаются списку обычным CSS.

## Публичные CSS-переменные

Эти переменные принадлежат строкам-вариантам, которые рендерит `ListboxOption`.

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--option-size` | `Listbox`, `ListboxOption` | Высота строки, задаётся через `size` |
| `--option-font-size`, `--option-line-height` | `Listbox`, `ListboxOption` | Размер текста строки, задаётся через `size` |
| `--option-br-ratio` | `ListboxOption` | Скругление строки как доля её высоты |
| `--option-color` | `ListboxOption` | Цвет текста |
| `--option-background-color` | `ListboxOption` | Фон по умолчанию |
| `--option-background-color-hover` | `ListboxOption` | Фон при наведении и у активного варианта |
| `--option-background-color-active` | `ListboxOption` | Фон при нажатии |

У самого списка свои:

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--listbox-size` | `Listbox` | Основа скругления списка, задаётся через `size` |
| `--listbox-gap` | `Listbox` | Промежуток между вариантами, по умолчанию `--spacing-2`; слитые выбранные строки его заполняют |

И он читает глобальные токены:

| Токен | Где используется | Назначение |
| --- | --- | --- |
| `--br-ratio` | `Listbox` | Доля `--listbox-size` в скруглении списка |
| `--surface-secondary` | `Listbox` | Фон списка |
| `--focus-color` | `Listbox` | Кольцо фокуса списка |

## Переменные частей

### Listbox

Задаётся в `packages/ui/src/Listbox/style.module.css`. Список — flex-колонка с `padding: var(--spacing-3)`, `gap: var(--listbox-gap)` и `overflow: auto`, как список `Select`. Его скругление — скругление вариантов плюс этот отступ, `--listbox-size`, умноженное на `--br-ratio`, плюс `--spacing-3`, поэтому его углы повторяют их углы, а `size` задаёт `--listbox-size` через `data-size`. Чтобы раздвинуть варианты, задавайте `--listbox-gap`, а не `gap`, тогда слитые выбранные строки заполнят промежуток. У него нет рамки и нет ограничения высоты: он растёт вместе с вариантами, пока вы не зададите `height` или `max-height`, а дальше прокручивается.

### ListboxGroup

Flex-колонка, которая наследует промежуток списка, поэтому варианты в группах и без них идут в одном ритме. Своей поверхности и стиля заголовка у группы нет — заголовок оформляйте сами.

### ListboxOption

`Listbox` объявляет `--option-size`, `--option-font-size` и `--option-line-height` для своего `size`, а строки их наследуют, поэтому эти три переменные можно переопределить на списке. Цвета и `--option-br-ratio` объявлены на самой строке, поэтому значения, заданные на `Listbox`, до них не доходят; переопределяйте их селектором, который нацелен на строки, или через `style` у каждого варианта.

`size` на списке задаёт высоту и шрифтовую шкалу всех строк, а `size` на варианте ставит ему собственный `data-size` и переопределяет их:

- `sm`: `var(--control-sm-size)`
- `md`: `var(--control-md-size)`, по умолчанию
- `lg`: `var(--control-lg-size)`

Высота фиксированная, поэтому строкам с двумя строками содержимого нужен `height: 'auto'`.

## Взаимодействие состояний и вариантов

- `aria-selected='true'` переключает строку на основные цвета.
- `data-active` отмечает вариант, на который список указывает через `aria-activedescendant`, и даёт ему фон наведения, чтобы позиция с клавиатуры была видна, пока фокус на списке.
- `:focus-visible` на списке рисует обводку 2px цветом `--focus-color`. Сами варианты фокус никогда не получают.
- `aria-disabled='true'` на строке сохраняет её цвета, приглушает её через `opacity: var(--disabled-opacity)`, отключает заливки наведения и нажатия и показывает курсор `not-allowed`; `disabled` на списке ставит его всем строкам.
- С `multiple` соседние выбранные строки сливаются: смежные углы становятся прямыми, а зазор между строками заполняется, так что серия выбранных вариантов читается как один блок.

Значения размера, выбранного и отключённого состояний лежат в `:where()`, который не добавляет специфичности к классу строки, поэтому их переопределяет ваш селектор из двух классов или атрибутов.

## Примеры

### Выбранные строки другого цвета

Класс на списке нацеливается на его строки и переназначает цвета выбранного состояния и скругление, не трогая невыбранные строки.

<!-- example: listbox/selected-rows-color.tsx -->
```tsx
import { Listbox, ListboxOption } from '@vega-ui/react';
import './examples.css';

export default function SelectedRowsColor() {
  return (
    <Listbox
      aria-label='Reminder before the meeting'
      defaultValue='10'
      className='listbox-accent'
      style={{ width: '100%', maxWidth: 280, border: '1px solid var(--separator-opaque)' }}
    >
      <ListboxOption value='0'>At the start time</ListboxOption>
      <ListboxOption value='5'>5 minutes before</ListboxOption>
      <ListboxOption value='10'>10 minutes before</ListboxOption>
      <ListboxOption value='30'>30 minutes before</ListboxOption>
    </Listbox>
  );
}
```
<!-- /example -->

```css
.listbox-accent [role='option'][aria-selected='true'] {
  --option-background-color: var(--color-green-accent-800);
  --option-background-color-hover: var(--color-green-accent-900);
  --option-background-color-active: var(--color-green-accent-1000);
}

.listbox-accent [role='option'] {
  --option-br-ratio: 0.5;
}
```

### Компактные строки в списке фиксированной высоты

`size='sm'` делает все строки ниже, а `maxHeight` превращает список в прокручиваемую область, которая держит активный вариант в поле зрения.

<!-- example: listbox/many-options.tsx -->
```tsx
import { Listbox, ListboxOption, Text } from '@vega-ui/react';
import { useState } from 'react';

const builds = Array.from({ length: 300 }, (_, index) => {
  const number = 1480 - index;
  const branch = index % 7 === 0 ? 'release/4.2' : 'main';
  return { value: number, label: `Build ${number}`, branch };
});

export default function ManyOptions() {
  const [build, setBuild] = useState<number | null>(1480);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)', width: '100%', maxWidth: 320 }}>
      <Listbox
        aria-label='Build to deploy'
        value={build}
        onChangeValue={(next) => setBuild(next ?? null)}
        size='sm'
        style={{ maxHeight: 240, border: '1px solid var(--separator-opaque)' }}
      >
        {builds.map((item) => (
          <ListboxOption key={item.value} value={item.value} label={item.label}>
            {item.label}
            <span style={{ marginInlineStart: 'auto', opacity: 0.7 }}>{item.branch}</span>
          </ListboxOption>
        ))}
      </Listbox>
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>{build === null ? 'No build selected.' : `Build ${build} will be deployed to staging.`}</Text>
    </div>
  );
}
```
<!-- /example -->

### Слитые выбранные строки

С `multiple` выберите соседние начинки — выбранные строки сольются в один блок.

<!-- example: listbox/several-choices.tsx -->
```tsx
import { Button, Listbox, ListboxOption, Text } from '@vega-ui/react';
import { useState } from 'react';

const toppings = [
  { value: 'cheese', label: 'Extra mozzarella', price: 1.5 },
  { value: 'mushrooms', label: 'Mushrooms', price: 1 },
  { value: 'olives', label: 'Black olives', price: 1 },
  { value: 'pepperoni', label: 'Pepperoni', price: 2 },
  { value: 'jalapenos', label: 'Jalapeños', price: 0.5 },
];

export default function SeveralChoices() {
  const [selected, setSelected] = useState<string[]>(['cheese']);
  const total = toppings
    .filter((item) => selected.includes(item.value))
    .reduce((sum, item) => sum + item.price, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-6)', width: '100%', maxWidth: 320 }}>
      <Listbox aria-label='Toppings' multiple value={selected} onChangeValue={setSelected} style={{ border: '1px solid var(--separator-opaque)' }}>
        {toppings.map((item) => (
          <ListboxOption key={item.value} value={item.value}>
            {item.label}
          </ListboxOption>
        ))}
      </Listbox>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-4)' }}>
        <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>
          {selected.length} selected · +${total.toFixed(2)}
        </Text>
        <Button size='sm' variant='secondary' appearance='ghost' disabled={selected.length === 0} onClick={() => setSelected([])}>
          Clear
        </Button>
      </div>
    </div>
  );
}
```
<!-- /example -->

## Что не переопределять

- `outline` списка в `:focus-visible`: это единственный индикатор фокуса, потому что варианты фокус не получают
- фон строк с `data-active`: по нему пользователи клавиатуры видят, где находятся
- цвета выбранного состояния так, что выбранные и невыбранные строки становятся похожи
- `overflow` списка: без него список с ограничением высоты перестаёт прокручиваться, и активный вариант может уйти из поля зрения
