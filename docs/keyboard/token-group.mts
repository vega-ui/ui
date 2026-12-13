import type { KeyboardSpec } from './types';

const example = 'token-group/minimal-composition.tsx';
const design = { role: 'gridcell', name: /^Design/ };
const research = { role: 'gridcell', name: /^Research/ };
const q3 = { role: 'gridcell', name: /^Q3/ };

const filters = 'token-group/selectable-filters.tsx';
const designFilter = { role: 'gridcell', name: 'Design' };
const researchFilter = { role: 'gridcell', name: 'Research' };

const reviewers = 'token-group/selected-values.tsx';
const lena = { role: 'gridcell', name: /^Lena Fischer/ };
const omar = { role: 'gridcell', name: /^Omar Haddad/ };
const input = { role: 'combobox', name: 'Reviewers' };
const clearAll = { role: 'button', name: 'Clear all' };
const removeOmar = { role: 'button', name: 'Remove Omar Haddad' };

export default [
  {
    keys: ['ArrowRight', 'ArrowDown'],
    en: 'Moves the focus to the next enabled token, skipping disabled ones, and stops at the last one. The Left and Right arrows follow the text direction, so they are mirrored in right-to-left.',
    ru: 'Переносит фокус на следующий доступный токен, пропуская отключённые, и останавливается на последнем. Стрелки влево и вправо следуют направлению текста, поэтому в right-to-left они зеркальны.',
    checks: [
      { example, steps: [{ focus: design }], press: 'ArrowRight', expect: [{ focused: research }] },
      { example, steps: [{ focus: design }], press: 'ArrowDown', expect: [{ focused: research }] },
      { example, steps: [{ focus: design }, { press: 'End' }], press: 'ArrowRight', expect: [{ focused: q3 }] },
      { example, dir: 'rtl', steps: [{ focus: design }], press: 'ArrowLeft', expect: [{ focused: research }] },
    ],
  },
  {
    keys: ['ArrowLeft', 'ArrowUp'],
    en: 'Moves the focus to the previous enabled token and stops at the first one.',
    ru: 'Переносит фокус на предыдущий доступный токен и останавливается на первом.',
    checks: [
      { example, steps: [{ focus: design }, { press: 'ArrowRight' }], press: 'ArrowLeft', expect: [{ focused: design }] },
      { example, steps: [{ focus: design }, { press: 'ArrowRight' }], press: 'ArrowUp', expect: [{ focused: design }] },
      { example, steps: [{ focus: design }], press: 'ArrowLeft', expect: [{ focused: design }] },
    ],
  },
  {
    keys: ['Home', 'End'],
    en: 'Moves the focus to the first or last enabled token.',
    ru: 'Переносит фокус на первый или последний доступный токен.',
    checks: [
      { example, steps: [{ focus: design }], press: 'End', expect: [{ focused: q3 }] },
      { example, steps: [{ focus: design }, { press: 'End' }], press: 'Home', expect: [{ focused: design }] },
    ],
  },
  {
    keys: ['Space', 'Enter'],
    en: 'With `selection`, selects the focused token: with `single` it replaces the selected one, with `multiple` it selects or unselects the focused token by itself. Without `selection`, does nothing.',
    ru: 'С `selection` выбирает токен в фокусе: при `single` заменяет выбранный, при `multiple` выбирает или снимает выбор с токена в фокусе сам по себе. Без `selection` ничего не делает.',
    checks: [
      { example: filters, steps: [{ focus: designFilter }, { press: 'ArrowRight' }], press: 'Space', expect: [{ attr: 'aria-selected', of: researchFilter, is: 'true' }, { attr: 'aria-selected', of: designFilter, is: 'true' }] },
      { example: filters, steps: [{ focus: designFilter }], press: 'Enter', before: [{ attr: 'aria-selected', of: designFilter, is: 'true' }], expect: [{ attr: 'aria-selected', of: designFilter, is: 'false' }] },
      { example, steps: [{ focus: design }], press: 'Space', expect: [{ attr: 'aria-selected', of: design, is: null }] },
    ],
  },
  {
    keys: ['Shift+ArrowRight', 'Shift+ArrowLeft'],
    en: 'With `selection="multiple"`, moves the focus and adds the token it lands on to the selection.',
    ru: 'С `selection="multiple"` переносит фокус и добавляет токен, на который он перешёл, к выбранным.',
    checks: [
      { example: filters, steps: [{ focus: designFilter }], press: 'Shift+ArrowRight', expect: [{ focused: researchFilter }, { attr: 'aria-selected', of: researchFilter, is: 'true' }, { attr: 'aria-selected', of: designFilter, is: 'true' }] },
      { example: filters, steps: [{ focus: designFilter }, { press: 'ArrowRight' }, { press: 'Space' }, { press: 'ArrowRight' }], press: 'Shift+ArrowLeft', expect: [{ focused: researchFilter }] },
    ],
  },
  {
    keys: ['Delete', 'Backspace'],
    en: 'Presses the `TokenRemove` of the focused token. Once the token is gone, the focus moves to the next token, to the previous one after the last, or to the element before the group when no token is left.',
    ru: 'Нажимает `TokenRemove` токена в фокусе. Когда токен убран, фокус переходит на следующий токен, после последнего — на предыдущий, а если токенов не осталось — на элемент перед группой.',
    checks: [
      { example, steps: [{ focus: design }], press: 'Delete', expect: [{ focused: research }, { hidden: design }] },
      { example, steps: [{ focus: design }, { press: 'End' }], press: 'Backspace', expect: [{ focused: research }, { hidden: q3 }] },
      { example: reviewers, steps: [{ focus: lena }, { press: 'Delete' }], press: 'Delete', before: [{ focused: omar }], expect: [{ focused: input }] },
    ],
  },
  {
    keys: ['Tab', 'Shift+Tab'],
    en: 'Tab enters the group on the selected token, or on the first enabled token when none is selected, then moves to the `TokenRemove` of the focused token, and the next Tab leaves the group. Shift+Tab goes back from the button to its token. The buttons of the other tokens stay out of the tab order.',
    ru: 'Tab входит в группу на выбранном токене или, если выбранного нет, на первом доступном, затем переходит на `TokenRemove` токена в фокусе, а следующий Tab выводит из группы. Shift+Tab возвращает с кнопки на её токен. Кнопки остальных токенов в порядок табуляции не входят.',
    checks: [
      { example: reviewers, steps: [{ focus: input }], press: 'Tab', expect: [{ focused: lena }] },
      { example: reviewers, steps: [{ focus: lena }, { press: 'ArrowRight' }], press: 'Tab', expect: [{ focused: removeOmar }] },
      { example: reviewers, steps: [{ focus: lena }, { press: 'ArrowRight' }, { press: 'Tab' }], press: 'Tab', expect: [{ focused: clearAll }] },
      { example: reviewers, steps: [{ focus: lena }, { press: 'Tab' }], press: 'Shift+Tab', expect: [{ focused: lena }] },
    ],
  },
] satisfies KeyboardSpec;
