import type { KeyboardSpec } from './types';

const example = 'color-swatch-picker/profile-accent-color.tsx';
const form = 'color-swatch-picker/new-calendar-form.tsx';
const labels = 'color-swatch-picker/filter-by-label-colors.tsx';
const red = { role: 'radio', name: 'Red' };
const teal = { role: 'radio', name: 'Teal' };
const blue = { role: 'radio', name: 'Blue' };
const indigo = { role: 'radio', name: 'Indigo' };
const graphite = { role: 'radio', name: 'Graphite' };
const calendarName = { role: 'textbox', name: 'Calendar name' };
const green = { role: 'radio', name: 'Green' };
const design = { role: 'checkbox', name: 'Design' };
const chore = { role: 'checkbox', name: 'Chore' };

export default [
  {
    keys: ['ArrowDown', 'ArrowRight'],
    en: 'Moves the focus to the next enabled swatch and picks it. This is native radio behaviour: Chromium and Firefox wrap from the last swatch to the first and, in RTL, move to the previous swatch on →; Safari does neither.',
    ru: 'Переносит фокус на следующий доступный образец и выбирает его. Это нативное поведение радиокнопок: Chromium и Firefox с последнего образца переходят на первый, а в RTL по → переносят на предыдущий; Safari не делает ни того, ни другого.',
    checks: [
      { example, steps: [{ focus: blue }], press: 'ArrowRight', before: [{ checked: true, of: blue }], expect: [{ checked: true, of: indigo }, { focused: indigo }] },
      { example, steps: [{ focus: blue }], press: 'ArrowDown', before: [{ checked: true, of: blue }], expect: [{ checked: true, of: indigo }, { focused: indigo }] },
      { example, steps: [{ focus: graphite }, { press: 'Space' }], press: 'ArrowRight', before: [{ checked: true, of: graphite }], expect: [{ checked: true, of: red }, { focused: red }] },
      { example, dir: 'rtl', steps: [{ focus: blue }], press: 'ArrowRight', before: [{ checked: true, of: blue }], expect: [{ checked: true, of: teal }, { focused: teal }] },
    ],
  },
  {
    keys: ['ArrowUp', 'ArrowLeft'],
    en: 'Moves the focus to the previous enabled swatch and picks it. Chromium and Firefox wrap from the first swatch to the last and, in RTL, move to the next swatch on ←; Safari does neither.',
    ru: 'Переносит фокус на предыдущий доступный образец и выбирает его. Chromium и Firefox с первого образца переходят на последний, а в RTL по ← переносят на следующий; Safari не делает ни того, ни другого.',
    checks: [
      { example, steps: [{ focus: blue }], press: 'ArrowLeft', before: [{ checked: true, of: blue }], expect: [{ checked: true, of: teal }, { focused: teal }] },
      { example, steps: [{ focus: blue }], press: 'ArrowUp', before: [{ checked: true, of: blue }], expect: [{ checked: true, of: teal }, { focused: teal }] },
      { example, dir: 'rtl', steps: [{ focus: blue }], press: 'ArrowLeft', before: [{ checked: true, of: blue }], expect: [{ checked: true, of: indigo }, { focused: indigo }] },
    ],
  },
  {
    keys: ['Tab'],
    en: 'Moves the focus into the group onto the picked swatch, or onto the first swatch when none is picked, and out of the group on the next press: the whole group is one tab stop. With `multiple` every swatch is a tab stop of its own.',
    ru: 'Переносит фокус в группу на выбранный образец, а если выбранного нет — на первый, и при следующем нажатии выводит из группы: вся группа — одна остановка Tab. С `multiple` каждый образец — отдельная остановка Tab.',
    checks: [
      { example: form, steps: [{ focus: calendarName }], press: 'Tab', before: [{ checked: true, of: green }], expect: [{ focused: green }] },
      { example: labels, steps: [{ focus: design }], press: 'Tab', expect: [{ focused: chore }] },
    ],
  },
  {
    keys: ['Space'],
    en: 'Picks the focused swatch if it is not picked yet. With `multiple` it checks or unchecks the focused swatch.',
    ru: 'Выбирает образец в фокусе, если он ещё не выбран. С `multiple` отмечает образец в фокусе или снимает с него отметку.',
    checks: [
      { example, steps: [{ focus: indigo }], press: 'Space', before: [{ checked: false, of: indigo }], expect: [{ checked: true, of: indigo }, { checked: false, of: blue }] },
      { example: labels, steps: [{ focus: design }], press: 'Space', before: [{ checked: false, of: design }], expect: [{ checked: true, of: design }, { focused: design }] },
      { example: labels, steps: [{ focus: design }, { press: 'Space' }], press: 'Space', before: [{ checked: true, of: design }], expect: [{ checked: false, of: design }] },
    ],
  },
] satisfies KeyboardSpec;
