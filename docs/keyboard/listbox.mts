import type { KeyboardSpec } from './types';

const basic = 'listbox/basic-usage.tsx';
const disabled = 'listbox/disabled-options.tsx';
const several = 'listbox/several-choices.tsx';
const filtered = 'listbox/filtered-options.tsx';
const empty = 'listbox/explain-an-empty-required-choice.tsx';
const labels = { role: 'listbox', name: 'Labels' };
const delivery = { role: 'listbox', name: 'Delivery method' };
const sizes = { role: 'listbox', name: 'Size' };
const toppings = { role: 'listbox', name: 'Toppings' };
const plan = { role: 'listbox', name: 'Workspace plan' };
const option = (name: string | RegExp) => ({ role: 'option', name });

export default [
  {
    keys: ['Tab'],
    en: 'Moves the focus to the list, which makes the option marked with `autoFocus`, the selected option, or the first enabled one active, in that order. The list is one tab stop.',
    ru: 'Переносит фокус на список, и активным становится вариант, отмеченный через `autoFocus`, выбранный вариант или первый доступный — в этом порядке. Список — одна остановка табуляции.',
    checks: [
      { example: filtered, steps: [{ focus: { role: 'textbox', name: 'Filter labels' } }], press: 'Tab', expect: [{ focused: labels }, { active: option('bug') }] },
    ],
  },
  {
    keys: ['ArrowDown', 'ArrowUp'],
    en: 'Selects the next or previous enabled option and makes it active, like a native `select` with `size`, skipping disabled ones and stopping at the ends. With `multiple`, only makes it active. The focus stays on the list.',
    ru: 'Выбирает следующий или предыдущий доступный вариант и делает его активным, как нативный `select` с `size`, пропуская отключённые и останавливаясь на краях. С `multiple` только делает его активным. Фокус остаётся на списке.',
    checks: [
      { example: disabled, steps: [{ focus: sizes }], press: 'ArrowDown', before: [{ active: option(/^M/) }], expect: [{ active: option(/^XL/) }, { attr: 'aria-selected', of: option(/^XL/), is: 'true' }, { attr: 'aria-selected', of: option(/^M/), is: 'false' }, { focused: sizes }] },
      { example: disabled, steps: [{ focus: sizes }, { press: 'ArrowUp' }], press: 'ArrowUp', before: [{ active: option(/^S\s?\d/) }], expect: [{ active: option(/^S\s?\d/) }, { attr: 'aria-selected', of: option(/^S\s?\d/), is: 'true' }] },
      { example: basic, steps: [{ focus: delivery }], press: 'ArrowUp', before: [{ active: option('Courier to the door') }], expect: [{ active: option('Pickup point') }, { attr: 'aria-selected', of: option('Pickup point'), is: 'true' }] },
      { example: several, steps: [{ focus: toppings }], press: 'ArrowDown', before: [{ attr: 'aria-selected', of: option('Mushrooms'), is: 'false' }], expect: [{ active: option('Mushrooms') }, { attr: 'aria-selected', of: option('Mushrooms'), is: 'false' }] },
    ],
  },
  {
    keys: ['Home', 'End'],
    en: 'Selects the first or last enabled option and makes it active. With `multiple`, only makes it active.',
    ru: 'Выбирает первый или последний доступный вариант и делает его активным. С `multiple` только делает его активным.',
    checks: [
      { example: disabled, steps: [{ focus: sizes }], press: 'Home', before: [{ active: option(/^M/) }], expect: [{ active: option(/^S\s?\d/) }, { attr: 'aria-selected', of: option(/^S\s?\d/), is: 'true' }] },
      { example: disabled, steps: [{ focus: sizes }, { press: 'Home' }], press: 'End', expect: [{ active: option(/^XL/) }, { attr: 'aria-selected', of: option(/^XL/), is: 'true' }] },
    ],
  },
  {
    keys: ['PageDown', 'PageUp'],
    en: 'Moves the active option down or up by the options that fit in the visible height of the list less one, like a native `select` with `size` (10 when the list has no layout), stopping at the last or first enabled one, and selects it. With `multiple`, only moves it.',
    ru: 'Переносит активный вариант вниз или вверх на число вариантов, которые помещаются в видимую высоту списка, без одного, как нативный `select` с `size` (на 10, если у списка нет раскладки), останавливаясь на последнем или первом доступном, и выбирает его. С `multiple` только переносит.',
    checks: [
      { example: filtered, steps: [{ focus: labels }], press: 'PageDown', before: [{ active: option('bug') }], expect: [{ active: option('design') }] },
      { example: filtered, steps: [{ focus: labels }, { press: 'End' }], press: 'PageUp', before: [{ active: option('duplicate') }], expect: [{ active: option('help wanted') }] },
      { example: basic, steps: [{ focus: delivery }], press: 'PageDown', before: [{ active: option('Courier to the door') }], expect: [{ active: option('Parcel locker') }, { attr: 'aria-selected', of: option('Parcel locker'), is: 'true' }] },
    ],
  },
  {
    keys: ['p'],
    en: 'Typeahead: a printable character selects the next option whose label starts with the typed text and makes it active, or with `multiple` only makes it active; characters typed quickly add up. Turned off with `typeahead={false}`.',
    ru: 'Поиск при наборе: печатный символ выбирает следующий вариант, чья подпись начинается с набранного текста, и делает его активным, а с `multiple` только делает активным; быстро набранные символы складываются. Отключается через `typeahead={false}`.',
    checks: [
      { example: basic, steps: [{ focus: delivery }], press: 'p', before: [{ active: option('Courier to the door') }], expect: [{ active: option('Parcel locker') }, { attr: 'aria-selected', of: option('Parcel locker'), is: 'true' }, { attr: 'aria-selected', of: option('Courier to the door'), is: 'false' }] },
      { example: several, steps: [{ focus: toppings }], press: 'm', before: [{ attr: 'aria-selected', of: option('Mushrooms'), is: 'false' }], expect: [{ active: option('Mushrooms') }, { attr: 'aria-selected', of: option('Mushrooms'), is: 'false' }] },
    ],
  },
  {
    keys: ['Enter', 'Space'],
    en: 'Selects the active option, such as the first one, which becomes active when the focus enters a list with nothing selected. With `multiple`, toggles it and keeps the other selected options.',
    ru: 'Выбирает активный вариант, например первый, который становится активным, когда фокус входит в список без выбора. С `multiple` переключает его, сохраняя остальные выбранные варианты.',
    checks: [
      { example: empty, steps: [{ focus: plan }], press: 'Enter', before: [{ active: option(/^Free/) }, { attr: 'aria-selected', of: option(/^Free/), is: 'false' }], expect: [{ attr: 'aria-selected', of: option(/^Free/), is: 'true' }] },
      { example: several, steps: [{ focus: toppings }, { press: 'ArrowDown' }], press: 'Space', before: [{ active: option('Mushrooms') }, { attr: 'aria-selected', of: option('Mushrooms'), is: 'false' }], expect: [{ attr: 'aria-selected', of: option('Mushrooms'), is: 'true' }, { attr: 'aria-selected', of: option('Extra mozzarella'), is: 'true' }] },
      { example: several, steps: [{ focus: toppings }], press: 'Space', before: [{ active: option('Extra mozzarella') }], expect: [{ attr: 'aria-selected', of: option('Extra mozzarella'), is: 'false' }] },
    ],
  },
  {
    keys: ['Shift+ArrowDown', 'Shift+ArrowUp'],
    en: 'With `multiple`: moves the active option and toggles it.',
    ru: 'С `multiple`: переносит активный вариант и переключает его.',
    checks: [
      { example: several, steps: [{ focus: toppings }], press: 'Shift+ArrowDown', before: [{ attr: 'aria-selected', of: option('Mushrooms'), is: 'false' }], expect: [{ active: option('Mushrooms') }, { attr: 'aria-selected', of: option('Mushrooms'), is: 'true' }] },
      { example: several, steps: [{ focus: toppings }, { press: 'ArrowDown' }, { press: 'ArrowDown' }], press: 'Shift+ArrowUp', before: [{ active: option('Black olives') }, { attr: 'aria-selected', of: option('Mushrooms'), is: 'false' }], expect: [{ active: option('Mushrooms') }, { attr: 'aria-selected', of: option('Mushrooms'), is: 'true' }] },
    ],
  },
  {
    keys: ['Shift+Space'],
    en: 'With `multiple`: selects every option from the anchor, the last option selected with Space or a click if it is still selected, or else the active one, to the active one.',
    ru: 'С `multiple`: выбирает все варианты от опорного — последнего выбранного пробелом или нажатием, если он всё ещё выбран, иначе активного — до активного.',
    checks: [
      { example: several, steps: [{ focus: toppings }, { press: 'Space' }, { press: 'Space' }, { press: 'ArrowDown' }, { press: 'ArrowDown' }], press: 'Shift+Space', before: [{ attr: 'aria-selected', of: option('Mushrooms'), is: 'false' }], expect: [{ attr: 'aria-selected', of: option('Mushrooms'), is: 'true' }, { attr: 'aria-selected', of: option('Black olives'), is: 'true' }] },
    ],
  },
  {
    keys: ['Control+Shift+Home', 'Control+Shift+End'],
    en: 'With `multiple`: selects every option from the anchor, the last option selected with Space or a click if it is still selected, or else the active one, to the first or last one and makes it active.',
    ru: 'С `multiple`: выбирает все варианты от опорного — последнего выбранного пробелом или нажатием, если он всё ещё выбран, иначе активного — до первого или последнего и делает его активным.',
    checks: [
      { example: several, steps: [{ focus: toppings }], press: 'Control+Shift+End', expect: [{ active: option('Jalapeños') }, { attr: 'aria-selected', of: option('Pepperoni'), is: 'true' }, { attr: 'aria-selected', of: option('Jalapeños'), is: 'true' }] },
      { example: several, steps: [{ focus: toppings }, { press: 'End' }], press: 'Control+Shift+Home', before: [{ active: option('Jalapeños') }, { attr: 'aria-selected', of: option('Mushrooms'), is: 'false' }], expect: [{ active: option('Extra mozzarella') }, { attr: 'aria-selected', of: option('Mushrooms'), is: 'true' }, { attr: 'aria-selected', of: option('Jalapeños'), is: 'true' }] },
    ],
  },
  {
    keys: ['Control+a'],
    en: 'With `multiple`: selects every enabled option, or clears the selection when all of them are selected. `Meta+A` on macOS.',
    ru: 'С `multiple`: выбирает все доступные варианты или снимает выбор, если выбраны все. На macOS `Meta+A`.',
    checks: [
      { example: several, steps: [{ focus: toppings }], press: 'Control+a', expect: [{ attr: 'aria-selected', of: option('Mushrooms'), is: 'true' }, { attr: 'aria-selected', of: option('Jalapeños'), is: 'true' }] },
      { example: several, steps: [{ focus: toppings }, { press: 'Control+a' }], press: 'Control+a', expect: [{ attr: 'aria-selected', of: option('Mushrooms'), is: 'false' }, { attr: 'aria-selected', of: option('Jalapeños'), is: 'false' }] },
    ],
  },
] satisfies KeyboardSpec;
