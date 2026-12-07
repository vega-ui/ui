import type { KeyboardSpec } from './types';

const example = 'month-field/typed-month-with-a-calendar-popover.tsx';
const input = { role: 'textbox', name: 'Billing month' };
const trigger = { role: 'button', name: 'Choose billing month' };
const previous = { role: 'button', name: 'Previous year' };
const next = { role: 'button', name: 'Next year' };
const month = (name: string) => ({ role: 'gridcell', name });

export default [
  {
    keys: ['Enter', 'Space'],
    en: 'On the trigger button: opens the calendar popup and moves the focus into the month grid: to the selected month, otherwise the month of today, otherwise the first available month.',
    ru: 'На кнопке-триггере: открывает всплывающий календарь и переносит фокус в сетку месяцев: на выбранный месяц, иначе на месяц сегодняшнего дня, иначе на первый доступный месяц.',
    checks: [
      { example, steps: [{ focus: trigger }], press: 'Enter', before: [{ hidden: previous }], expect: [{ visible: previous }, { focused: month('March') }] },
      { example, steps: [{ focus: trigger }], press: 'Space', before: [{ hidden: previous }], expect: [{ visible: previous }, { focused: month('March') }] },
    ],
  },
  {
    keys: ['Tab', 'Shift+Tab'],
    en: 'In the popup: moves the focus between the header buttons and the month grid. The popup is not modal: Tab from its last element leaves it, and it stays open until Escape, an outside click or a pick.',
    ru: 'Во всплывающем календаре: переносит фокус между кнопками шапки и сеткой месяцев. Календарь не модальный: Tab с его последнего элемента выводит фокус наружу, а календарь остаётся открытым до Escape, клика снаружи или выбора месяца.',
    checks: [
      { example, steps: [{ focus: trigger }, { press: 'Enter' }], press: 'Shift+Tab', before: [{ focused: month('March') }], expect: [{ focused: next }] },
      { example, steps: [{ focus: trigger }, { press: 'Enter' }, { focus: next }], press: 'Tab', before: [{ focused: next }], expect: [{ focused: month('March') }] },
    ],
  },
  {
    keys: ['Enter', 'Space'],
    en: 'On a month in the popup: writes the month into the input, closes the popup and returns the focus to the trigger button. The arrow keys, Home, End, Page Up and Page Down move the focus as in MonthPicker.',
    ru: 'На месяце во всплывающем календаре: записывает месяц в поле, закрывает календарь и возвращает фокус на кнопку-триггер. Стрелки, Home, End, Page Up и Page Down переносят фокус как в MonthPicker.',
    checks: [
      { example, steps: [{ focus: trigger }, { press: 'Enter' }, { focus: month('April') }], press: 'Enter', before: [{ value: '03.2026', of: input }], expect: [{ value: '04.2026', of: input }, { hidden: previous }, { focused: trigger }] },
      { example, steps: [{ focus: trigger }, { press: 'Enter' }, { focus: month('April') }], press: 'Space', expect: [{ value: '04.2026', of: input }, { hidden: previous }, { focused: trigger }] },
    ],
  },
  {
    keys: ['Escape'],
    en: 'On the months: closes the popup without changing the month and returns the focus to the trigger button. On the years: goes back to the months.',
    ru: 'На месяцах: закрывает всплывающий календарь, не меняя месяц, и возвращает фокус на кнопку-триггер. На годах: возвращает к месяцам.',
    checks: [
      { example, steps: [{ focus: trigger }, { press: 'Enter' }, { press: 'ArrowRight' }], press: 'Escape', expect: [{ hidden: previous }, { focused: trigger }, { value: '03.2026', of: input }] },
    ],
  },
] satisfies KeyboardSpec;
