import type { KeyboardSpec } from './types';

const example = 'select/field-variant.tsx';
const combobox = { role: 'combobox', name: 'Route the ticket to' };
const option = (name: string) => ({ role: 'option', name });
const closed = { attr: 'aria-expanded', of: combobox, is: 'false' };
const opened = { attr: 'aria-expanded', of: combobox, is: 'true' };
const open = [{ focus: combobox }, { press: 'ArrowDown' }];
const several = 'select/multiple.tsx';
const channels = { role: 'combobox', name: 'Send release notes by' };
const openSeveral = [{ focus: channels }, { press: 'ArrowDown' }];
const shown = { attr: 'aria-expanded', of: channels, is: 'true' };
const hidden = { attr: 'aria-expanded', of: channels, is: 'false' };
const selected = (name: string, is: boolean) => ({ attr: 'aria-selected', of: option(name), is: String(is) });

export default [
  {
    keys: ['ArrowDown', 'ArrowUp', 'Enter', 'Space'],
    en: 'On the closed combobox: opens the list and makes the selected option, or the first one, active; with `multiple`, the first selected option in list order. The focus stays on the combobox.',
    ru: 'На закрытом комбобоксе: открывает список и делает активным выбранный вариант или первый; с `multiple` — первый выбранный по порядку списка. Фокус остаётся на комбобоксе.',
    checks: [
      { example: several, steps: [{ focus: channels }], press: 'ArrowDown', before: [hidden], expect: [shown, { active: option('Push notifications') }, { focused: channels }] },
      { example, steps: [{ focus: combobox }], press: 'ArrowDown', before: [closed], expect: [opened, { active: option('Billing') }, { focused: combobox }] },
      { example, steps: [{ focus: combobox }], press: 'ArrowUp', before: [closed], expect: [opened, { active: option('Billing') }] },
      { example, steps: [{ focus: combobox }], press: 'Enter', before: [closed], expect: [opened, { active: option('Billing') }] },
      { example, steps: [{ focus: combobox }], press: 'Space', before: [closed], expect: [opened, { active: option('Billing') }] },
    ],
  },
  {
    keys: ['ArrowDown', 'ArrowUp'],
    en: 'In the open list: moves the active option to the next or previous enabled one and stops at the ends.',
    ru: 'В открытом списке: переносит активный вариант на следующий или предыдущий доступный и останавливается на краях.',
    checks: [
      { example, steps: open, press: 'ArrowDown', before: [{ active: option('Billing') }], expect: [{ active: option('Onboarding') }, { focused: combobox }] },
      { example, steps: [...open, { press: 'ArrowDown' }], press: 'ArrowUp', before: [{ active: option('Onboarding') }], expect: [{ active: option('Billing') }] },
      { example, steps: open, press: 'ArrowUp', expect: [{ active: option('Billing') }, opened] },
    ],
  },
  {
    keys: ['Home', 'End'],
    en: 'Makes the first or last enabled option active, opening the list if it is closed.',
    ru: 'Делает активным первый или последний доступный вариант и открывает список, если он закрыт.',
    checks: [
      { example, steps: [{ focus: combobox }], press: 'End', before: [closed], expect: [opened, { active: option('Customer success') }] },
      { example, steps: [...open, { press: 'End' }], press: 'Home', before: [{ active: option('Customer success') }], expect: [{ active: option('Billing') }] },
    ],
  },
  {
    keys: ['PageDown', 'PageUp'],
    en: 'Moves the active option down or up by the options that fit in the visible height of the open list less one (10 when the list has no layout), stopping at the last or first one.',
    ru: 'Переносит активный вариант вниз или вверх на число вариантов, которые помещаются в видимую высоту открытого списка, без одного (на 10, если у списка нет раскладки), останавливаясь на последнем или первом.',
    checks: [
      { example, steps: open, press: 'PageDown', before: [{ active: option('Billing') }], expect: [{ active: option('Customer success') }] },
      { example, steps: [...open, { press: 'End' }], press: 'PageUp', before: [{ active: option('Customer success') }], expect: [{ active: option('Billing') }] },
    ],
  },
  {
    keys: ['s'],
    en: 'Typeahead: a printable character makes the next option whose label starts with the typed text active; characters typed quickly add up. On the closed combobox it also opens the list without selecting.',
    ru: 'Поиск при наборе: печатный символ делает активным следующий вариант, чья подпись начинается с набранного текста; быстро набранные символы складываются. На закрытом комбобоксе он также открывает список, не выбирая вариант.',
    checks: [
      { example, steps: [{ focus: combobox }], press: 's', before: [closed], expect: [opened, { active: option('Security & compliance') }, { attr: 'aria-selected', of: option('Security & compliance'), is: 'false' }] },
      { example, steps: open, press: 's', before: [{ active: option('Billing') }], expect: [{ active: option('Security & compliance') }] },
    ],
  },
  {
    keys: ['Enter', 'Space'],
    en: 'In the open list: selects the active option and closes the list. With `multiple`, toggles it, keeps the other selected options and leaves the list open. The focus stays on the combobox.',
    ru: 'В открытом списке: выбирает активный вариант и закрывает список. С `multiple` переключает его, сохраняя остальные выбранные варианты, и оставляет список открытым. Фокус остаётся на комбобоксе.',
    checks: [
      { example: several, steps: openSeveral, press: 'Space', before: [selected('Push notifications', true)], expect: [selected('Push notifications', false), selected('Slack', true), shown, { focused: channels }] },
      { example: several, steps: [...openSeveral, { press: 'ArrowUp' }], press: 'Enter', before: [selected('Email', false)], expect: [selected('Email', true), shown] },
      { example, steps: [...open, { press: 'ArrowDown' }], press: 'Enter', before: [opened], expect: [closed, { focused: combobox }] },
      { example, steps: [...open, { press: 'ArrowDown' }], press: 'Space', before: [opened], expect: [closed, { focused: combobox }] },
      { example, steps: [...open, { press: 'ArrowDown' }, { press: 'Enter' }], press: 'ArrowDown', before: [closed], expect: [{ attr: 'aria-selected', of: option('Onboarding'), is: 'true' }, { active: option('Onboarding') }] },
    ],
  },
  {
    keys: ['Escape'],
    en: 'Closes the list without changing the value. The focus stays on the combobox.',
    ru: 'Закрывает список, не меняя значение. Фокус остаётся на комбобоксе.',
    checks: [
      { example, steps: [...open, { press: 'ArrowDown' }], press: 'Escape', before: [opened], expect: [closed, { focused: combobox }] },
      { example, steps: [...open, { press: 'ArrowDown' }, { press: 'Escape' }], press: 'ArrowDown', before: [closed], expect: [{ attr: 'aria-selected', of: option('Onboarding'), is: 'false' }, { active: option('Billing') }] },
    ],
  },
  {
    keys: ['Alt+ArrowUp'],
    en: 'In the open list: selects the active option and closes the list. With `multiple`, only closes it.',
    ru: 'В открытом списке: выбирает активный вариант и закрывает список. С `multiple` только закрывает его.',
    checks: [
      { example, steps: [...open, { press: 'ArrowDown' }], press: 'Alt+ArrowUp', before: [opened], expect: [closed, { focused: combobox }] },
      { example, steps: [...open, { press: 'ArrowDown' }, { press: 'Alt+ArrowUp' }], press: 'ArrowDown', before: [closed], expect: [{ attr: 'aria-selected', of: option('Onboarding'), is: 'true' }] },
      { example: several, steps: [...openSeveral, { press: 'ArrowDown' }], press: 'Alt+ArrowUp', before: [shown], expect: [hidden, { focused: channels }] },
      { example: several, steps: [...openSeveral, { press: 'ArrowDown' }, { press: 'Alt+ArrowUp' }], press: 'ArrowDown', before: [hidden], expect: [selected('Text messages', false), selected('Slack', true)] },
    ],
  },
  {
    keys: ['Tab'],
    en: 'In the open list: selects the active option if it was moved to from the keyboard, closes the list and moves the focus on. With `multiple`, closes the list without selecting.',
    ru: 'В открытом списке: выбирает активный вариант, если к нему перешли с клавиатуры, закрывает список и переносит фокус дальше. С `multiple` закрывает список, ничего не выбирая.',
    checks: [
      { example: several, steps: [...openSeveral, { press: 'ArrowDown' }], press: 'Tab', before: [shown], expect: [hidden] },
      { example: several, steps: [...openSeveral, { press: 'ArrowDown' }, { press: 'Tab' }, { focus: channels }], press: 'ArrowDown', before: [hidden], expect: [selected('Text messages', false), selected('Slack', true)] },
      { example, steps: [...open, { press: 'ArrowDown' }], press: 'Tab', before: [opened], expect: [closed] },
      { example, steps: [...open, { press: 'ArrowDown' }, { press: 'Tab' }, { focus: combobox }], press: 'ArrowDown', before: [closed], expect: [{ attr: 'aria-selected', of: option('Onboarding'), is: 'true' }] },
    ],
  },
  {
    keys: ['Shift+ArrowDown', 'Shift+ArrowUp'],
    en: 'With `multiple`, in the open list: moves the active option and toggles it.',
    ru: 'С `multiple`, в открытом списке: переносит активный вариант и переключает его.',
    checks: [
      { example: several, steps: openSeveral, press: 'Shift+ArrowDown', before: [selected('Text messages', false)], expect: [{ active: option('Text messages') }, selected('Text messages', true), shown] },
      { example: several, steps: openSeveral, press: 'Shift+ArrowUp', before: [selected('Email', false)], expect: [{ active: option('Email') }, selected('Email', true)] },
    ],
  },
  {
    keys: ['Shift+Space'],
    en: 'With `multiple`, in the open list: selects every option from the anchor, the last option selected with Space or a click if it is still selected, or else the active one, to the active one.',
    ru: 'С `multiple`, в открытом списке: выбирает все варианты от опорного — последнего выбранного пробелом или нажатием, если он всё ещё выбран, иначе активного — до активного.',
    checks: [
      { example: several, steps: [...openSeveral, { press: 'Space' }, { press: 'Space' }, { press: 'ArrowDown' }, { press: 'ArrowDown' }], press: 'Shift+Space', before: [selected('Text messages', false)], expect: [selected('Text messages', true), selected('Slack', true)] },
    ],
  },
  {
    keys: ['Control+Shift+Home', 'Control+Shift+End'],
    en: 'With `multiple`, in the open list: selects every option from the anchor, the last option selected with Space or a click if it is still selected, or else the active one, to the first or last one and makes it active.',
    ru: 'С `multiple`, в открытом списке: выбирает все варианты от опорного — последнего выбранного пробелом или нажатием, если он всё ещё выбран, иначе активного — до первого или последнего и делает его активным.',
    checks: [
      { example: several, steps: openSeveral, press: 'Control+Shift+End', expect: [{ active: option('Webhook') }, selected('Text messages', true), selected('Webhook', true)] },
      { example: several, steps: [...openSeveral, { press: 'End' }], press: 'Control+Shift+Home', before: [{ active: option('Webhook') }], expect: [{ active: option('Email') }, selected('Email', true), selected('Text messages', true)] },
    ],
  },
  {
    keys: ['Control+a'],
    en: 'With `multiple`, in the open list: selects every enabled option, or clears the selection when all of them are selected. `Meta+A` on macOS.',
    ru: 'С `multiple`, в открытом списке: выбирает все доступные варианты или снимает выбор, если выбраны все. На macOS `Meta+A`.',
    checks: [
      { example: several, steps: openSeveral, press: 'Control+a', expect: [selected('Email', true), selected('Text messages', true), selected('Webhook', true)] },
      { example: several, steps: [...openSeveral, { press: 'Control+a' }], press: 'Control+a', expect: [selected('Email', false), selected('Text messages', false), selected('Webhook', false)] },
    ],
  },
] satisfies KeyboardSpec;
