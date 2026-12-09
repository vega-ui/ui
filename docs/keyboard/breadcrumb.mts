import type { KeyboardSpec } from './types';

const trail = 'breadcrumb/trail-above-heading.tsx';
const collapsed = 'breadcrumb/hidden-levels-menu.tsx';
const link = (name: string) => ({ role: 'link', name });
const hiddenLevels = { role: 'button', name: 'Hidden levels' };

export default [
  {
    keys: ['Tab', 'Shift+Tab'],
    en: 'Moves the focus through the links of the trail in order, the current page included. Separators are not focusable.',
    ru: 'Переносит фокус по порядку через ссылки цепочки, включая текущую страницу. Разделители не получают фокус.',
    checks: [
      { example: trail, steps: [{ focus: link('Home') }], press: 'Tab', expect: [{ focused: link('Projects') }] },
      { example: trail, steps: [{ focus: link('Spring release') }], press: 'Tab', expect: [{ focused: link('Tasks') }] },
      { example: trail, steps: [{ focus: link('Spring release') }], press: 'Shift+Tab', expect: [{ focused: link('Projects') }] },
    ],
  },
  {
    keys: ['Enter'],
    en: 'Follows the focused link natively. On a menu trigger, such as the `…` button of hidden levels, opens its menu.',
    ru: 'Нативно переходит по ссылке в фокусе. На кнопке меню, например `…` скрытых уровней, открывает её меню.',
    checks: [
      { example: collapsed, steps: [{ focus: hiddenLevels }], press: 'Enter', before: [{ attr: 'aria-expanded', of: hiddenLevels, is: 'false' }], expect: [{ attr: 'aria-expanded', of: hiddenLevels, is: 'true' }, { visible: { role: 'menuitem', name: 'Spring release' } }] },
    ],
  },
] satisfies KeyboardSpec;
