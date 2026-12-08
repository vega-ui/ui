import type { KeyboardSpec } from './types';

const example = 'color-area/minimal-composition.tsx';
const saturation = { role: 'slider', name: 'Saturation' };
const brightness = { role: 'slider', name: 'Brightness' };

export default [
  {
    keys: ['ArrowRight', 'ArrowLeft'],
    en: 'On either input: increases or decreases the saturation by one, moving the thumb across. In a right-to-left area, ← increases it instead of →.',
    ru: 'На любом из двух input: увеличивает или уменьшает насыщенность на единицу, сдвигая бегунок по горизонтали. В области с направлением справа налево насыщенность увеличивает ←, а не →.',
    checks: [
      { example, steps: [{ focus: saturation }], press: 'ArrowRight', before: [{ value: '76', of: saturation }], expect: [{ value: '77', of: saturation }, { value: '96', of: brightness }] },
      { example, steps: [{ focus: saturation }], press: 'ArrowLeft', before: [{ value: '76', of: saturation }], expect: [{ value: '75', of: saturation }] },
      { example, steps: [{ focus: brightness }], press: 'ArrowRight', before: [{ value: '76', of: saturation }], expect: [{ value: '77', of: saturation }, { focused: brightness }] },
      { example, dir: 'rtl', steps: [{ focus: saturation }], press: 'ArrowRight', before: [{ value: '76', of: saturation }], expect: [{ value: '75', of: saturation }] },
    ],
  },
  {
    keys: ['ArrowUp', 'ArrowDown'],
    en: 'On either input: increases or decreases the brightness by one, moving the thumb up or down.',
    ru: 'На любом из двух input: увеличивает или уменьшает яркость на единицу, сдвигая бегунок вверх или вниз.',
    checks: [
      { example, steps: [{ focus: brightness }], press: 'ArrowUp', before: [{ value: '96', of: brightness }], expect: [{ value: '97', of: brightness }, { value: '76', of: saturation }] },
      { example, steps: [{ focus: brightness }], press: 'ArrowDown', before: [{ value: '96', of: brightness }], expect: [{ value: '95', of: brightness }] },
      { example, steps: [{ focus: saturation }], press: 'ArrowUp', before: [{ value: '96', of: brightness }], expect: [{ value: '97', of: brightness }, { focused: saturation }] },
    ],
  },
  {
    keys: ['PageUp', 'PageDown'],
    en: 'Increases or decreases the value of the focused input by ten: the saturation or the brightness.',
    ru: 'Увеличивает или уменьшает на десять значение input в фокусе: насыщенность или яркость.',
    checks: [
      { example, steps: [{ focus: brightness }], press: 'PageDown', before: [{ value: '96', of: brightness }], expect: [{ value: '86', of: brightness }, { value: '76', of: saturation }] },
      { example, steps: [{ focus: saturation }], press: 'PageDown', before: [{ value: '76', of: saturation }], expect: [{ value: '66', of: saturation }, { value: '96', of: brightness }] },
      { example, steps: [{ focus: saturation }, { press: 'PageDown' }], press: 'PageUp', before: [{ value: '66', of: saturation }], expect: [{ value: '76', of: saturation }] },
    ],
  },
  {
    keys: ['Home', 'End'],
    en: 'Moves the value of the focused input to `0` or `100`: the saturation to the start or the end of the row, the brightness to the bottom or the top.',
    ru: 'Переносит значение input в фокусе в `0` или `100`: насыщенность — в начало или конец ряда, яркость — вниз или вверх.',
    checks: [
      { example, steps: [{ focus: saturation }], press: 'Home', before: [{ value: '76', of: saturation }], expect: [{ value: '0', of: saturation }] },
      { example, steps: [{ focus: saturation }], press: 'End', before: [{ value: '76', of: saturation }], expect: [{ value: '100', of: saturation }] },
      { example, steps: [{ focus: brightness }], press: 'Home', before: [{ value: '96', of: brightness }], expect: [{ value: '0', of: brightness }, { value: '76', of: saturation }] },
      { example, steps: [{ focus: brightness }], press: 'End', before: [{ value: '96', of: brightness }], expect: [{ value: '100', of: brightness }] },
    ],
  },
  {
    keys: ['Tab', 'Shift+Tab'],
    en: 'Moves the focus between the two inputs in their order, then out of the area.',
    ru: 'Переносит фокус между двумя input в их порядке, а затем за пределы области.',
    checks: [
      { example, steps: [{ focus: saturation }], press: 'Tab', expect: [{ focused: brightness }] },
      { example, steps: [{ focus: brightness }], press: 'Shift+Tab', expect: [{ focused: saturation }] },
    ],
  },
] satisfies KeyboardSpec;
