import type { KeyboardSpec } from './types';

const example = 'time-field/quarter-hour-step.tsx';
const input = { role: 'textbox', name: 'Class starts' };
const left = (count: number) => Array.from({ length: count }, () => ({ press: 'ArrowLeft' }));

export default [
  {
    keys: ['ArrowUp', 'ArrowDown'],
    en: 'Moves the segment under the caret to its next value on `step` (seconds, 60 by default and 1 with seconds in the format, counted from `min`) and wraps around its range without changing the others: the minutes by `step / 60`, the hours by `step / 3600` and the seconds by `step`, each when that divides the next unit; a segment the step passes only in whole larger units stays put, and any other step moves by one. By default the hours and the minutes move by one, and the seconds stay, or move by one with seconds in the format.',
    ru: 'Переводит сегмент под кареткой на следующее значение по `step` (в секундах, по умолчанию 60, а с секундами в формате — 1, с отсчётом от `min`) и переходит по кругу, не затрагивая остальные: минуты — на `step / 60`, часы — на `step / 3600`, секунды — на `step`, если это делит следующую единицу; сегмент, который шаг проходит только целыми бо́льшими единицами, не меняется, а при любом другом шаге значение меняется на один. По умолчанию часы и минуты меняются на один, а секунды не меняются или, с секундами в формате, тоже меняются на один.',
    checks: [
      { example, steps: [{ focus: input }], press: 'ArrowDown', before: [{ value: '18:45', of: input }], expect: [{ value: '18:30', of: input }] },
      { example, steps: [{ focus: input }], press: 'ArrowUp', expect: [{ value: '18:00', of: input }] },
      { example, steps: [{ focus: input }, ...left(4)], press: 'ArrowUp', expect: [{ value: '19:45', of: input }] },
      { example, steps: [{ focus: input }, ...left(4)], press: 'ArrowDown', expect: [{ value: '17:45', of: input }] },
    ],
  },
] satisfies KeyboardSpec;
