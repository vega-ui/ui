import type { KeyboardSpec } from './types';

const example = 'color-field/minimal-composition.tsx';
const input = { role: 'textbox', name: 'Brand color' };
const trigger = { role: 'button', name: 'Choose brand color' };
const picker = { role: 'dialog', name: 'Choose brand color' };
const saturation = { role: 'slider', name: 'Saturation' };

export default [
  {
    keys: ['Enter', 'Space'],
    en: 'On the trigger button: opens the picker popup. The focus stays on the trigger.',
    ru: 'На кнопке-триггере: открывает всплывающую палитру. Фокус остаётся на триггере.',
    checks: [
      { example, steps: [{ focus: trigger }], press: 'Enter', before: [{ hidden: picker }], expect: [{ visible: picker }, { focused: trigger }] },
      { example, steps: [{ focus: trigger }], press: 'Space', before: [{ hidden: picker }], expect: [{ visible: picker }, { focused: trigger }] },
    ],
  },
  {
    keys: ['Tab', 'Shift+Tab'],
    en: 'From the trigger of an open popup: moves the focus into the popup, to its first part, and back. The popup is not modal: Tab from its last element leaves it, and it stays open until Escape or an outside click.',
    ru: 'С триггера открытой палитры: переносит фокус в палитру, на её первую часть, и обратно. Палитра не модальная: Tab с её последнего элемента выводит фокус наружу, а палитра остаётся открытой до Escape или клика снаружи.',
    checks: [
      { example, steps: [{ focus: trigger }, { press: 'Enter' }], press: 'Tab', expect: [{ focused: saturation }] },
      { example, steps: [{ focus: trigger }, { press: 'Enter' }, { press: 'Tab' }], press: 'Shift+Tab', before: [{ focused: saturation }], expect: [{ focused: trigger }, { visible: picker }] },
    ],
  },
  {
    keys: ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'],
    en: 'On a part in the popup: changes the color as in ColorArea and ColorSlider, and the input shows the new hex at once.',
    ru: 'На части в палитре: меняет цвет так же, как в ColorArea и ColorSlider, и input сразу показывает новый hex.',
    checks: [
      { example, steps: [{ focus: trigger }, { press: 'Enter' }, { press: 'Tab' }], press: 'ArrowRight', before: [{ value: '#3b82f6', of: input }], expect: [{ value: '77', of: saturation }, { value: '#3880f5', of: input }] },
    ],
  },
  {
    keys: ['Escape'],
    en: 'In the popup: closes it and returns the focus to the trigger button. The color picked so far stays.',
    ru: 'В палитре: закрывает её и возвращает фокус на кнопку-триггер. Уже выбранный цвет остаётся.',
    checks: [
      { example, steps: [{ focus: trigger }, { press: 'Enter' }, { press: 'Tab' }, { press: 'ArrowRight' }], press: 'Escape', expect: [{ hidden: picker }, { focused: trigger }, { value: '#3880f5', of: input }] },
    ],
  },
] satisfies KeyboardSpec;
