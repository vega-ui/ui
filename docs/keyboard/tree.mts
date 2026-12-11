import type { KeyboardSpec } from './types';

const example = 'tree/minimal-composition.tsx';
const item = (name: string) => ({ role: 'treeitem', name });
const src = item('src');
const components = item('components');
const docs = item('docs');
const readme = item('README.md');

const destination = 'tree/destination-folder.tsx';
const finance = item('Finance');
const archive = item('Archive');

const offline = 'tree/offline-folders.tsx';
const clear = { role: 'button', name: 'Clear' };
const design = item('Design');
const icons = item('Icons');
const illustrations = item('Illustrations');
const docsFolder = item('Docs');
const releases = item('Releases');

const locked = 'tree/locked-folder.tsx';
const legal = item('Legal');

const browser = 'tree/document-browser.tsx';

export default [
  {
    keys: ['ArrowDown', 'ArrowUp'],
    en: 'Moves the focus to the next or previous visible item, without wrapping around the ends. Items inside a closed item are skipped. Disabled items take the focus too.',
    ru: 'Переносит фокус на следующий или предыдущий видимый элемент, не переходя с края на противоположный конец. Элементы внутри закрытого элемента пропускаются. Отключённые элементы тоже получают фокус.',
    checks: [
      { example, steps: [{ focus: src }], press: 'ArrowDown', expect: [{ focused: components }] },
      { example, steps: [{ focus: components }], press: 'ArrowUp', expect: [{ focused: src }] },
      { example, steps: [{ focus: readme }], press: 'ArrowDown', expect: [{ focused: readme }] },
      { example: locked, steps: [{ focus: { role: 'treeitem', name: 'Published' } }], press: 'ArrowDown', expect: [{ focused: legal }] },
    ],
  },
  {
    keys: ['ArrowRight'],
    en: 'On a closed item with children: opens it and keeps the focus on it. On an open item, disabled or not: moves the focus to its first child. Does nothing on an item without children or on a closed disabled one. Mirrored in right-to-left, where ← does it.',
    ru: 'На закрытом элементе с детьми: открывает его и оставляет фокус на нём. На открытом элементе, отключённом или нет: переносит фокус на его первого ребёнка. На элементе без детей и на закрытом отключённом ничего не делает. При письме справа налево зеркально: это делает ←.',
    checks: [
      { example, steps: [{ focus: docs }], press: 'ArrowRight', before: [{ attr: 'aria-expanded', of: docs, is: 'false' }], expect: [{ focused: docs }, { attr: 'aria-expanded', of: docs, is: 'true' }] },
      { example, steps: [{ focus: src }], press: 'ArrowRight', expect: [{ focused: components }] },
      { example, steps: [{ focus: readme }], press: 'ArrowRight', expect: [{ focused: readme }] },
      { example, dir: 'rtl', steps: [{ focus: docs }], press: 'ArrowLeft', expect: [{ attr: 'aria-expanded', of: docs, is: 'true' }] },
      { example: locked, steps: [{ focus: legal }], press: 'ArrowRight', expect: [{ focused: legal }, { attr: 'aria-expanded', of: legal, is: 'false' }] },
    ],
  },
  {
    keys: ['ArrowLeft'],
    en: 'On an open item: closes it. On a closed item, an item without children or an open disabled item: moves the focus to its parent. Mirrored in right-to-left, where → does it.',
    ru: 'На открытом элементе: закрывает его. На закрытом элементе, элементе без детей или открытом отключённом элементе: переносит фокус на его родителя. При письме справа налево зеркально: это делает →.',
    checks: [
      { example, steps: [{ focus: src }], press: 'ArrowLeft', before: [{ attr: 'aria-expanded', of: src, is: 'true' }], expect: [{ focused: src }, { attr: 'aria-expanded', of: src, is: 'false' }] },
      { example, steps: [{ focus: components }], press: 'ArrowLeft', expect: [{ focused: src }] },
      { example, dir: 'rtl', steps: [{ focus: components }], press: 'ArrowRight', expect: [{ focused: src }] },
    ],
  },
  {
    keys: ['Home', 'End'],
    en: 'Moves the focus to the first or last visible item.',
    ru: 'Переносит фокус на первый или последний видимый элемент.',
    checks: [
      { example, steps: [{ focus: components }], press: 'Home', expect: [{ focused: src }] },
      { example, steps: [{ focus: src }], press: 'End', expect: [{ focused: readme }] },
    ],
  },
  {
    keys: ['*'],
    en: 'Opens every item with children on the level of the focused item, except disabled ones. The focus stays where it is.',
    ru: 'Открывает все элементы с детьми на уровне элемента в фокусе, кроме отключённых. Фокус остаётся на месте.',
    checks: [
      { example, steps: [{ focus: src }], press: '*', before: [{ attr: 'aria-expanded', of: docs, is: 'false' }], expect: [{ focused: src }, { attr: 'aria-expanded', of: docs, is: 'true' }] },
      { example, steps: [{ focus: components }], press: '*', expect: [{ attr: 'aria-expanded', of: components, is: 'true' }, { attr: 'aria-expanded', of: item('hooks'), is: 'true' }] },
      { example: locked, steps: [{ focus: item('Team') }], press: '*', expect: [{ focused: item('Team') }, { attr: 'aria-expanded', of: legal, is: 'false' }] },
    ],
  },
  {
    keys: ['r'],
    en: 'Typeahead: a printable character moves the focus to the next visible item whose text starts with the typed text; characters typed quickly add up. Items inside closed items are not searched. Turned off with `typeahead={false}`.',
    ru: 'Поиск при наборе: печатный символ переносит фокус на следующий видимый элемент, чей текст начинается с набранного; быстро набранные символы складываются. Элементы внутри закрытых элементов не участвуют. Отключается через `typeahead={false}`.',
    checks: [
      { example, steps: [{ focus: src }], press: 'r', expect: [{ focused: readme }] },
      { example, steps: [{ focus: src }], press: 'd', expect: [{ focused: docs }] },
    ],
  },
  {
    keys: ['Space'],
    en: 'In a tree with selection: selects the focused item. With `multiple`, selects or deselects it and keeps the others. Does nothing on a disabled item or in a tree without selection.',
    ru: 'В дереве с выбором: выбирает элемент в фокусе. С `multiple` выбирает его или снимает выбор, сохраняя остальные. На отключённом элементе и в дереве без выбора ничего не делает.',
    checks: [
      { example: destination, steps: [{ focus: finance }], press: 'Space', before: [{ attr: 'aria-selected', of: finance, is: 'false' }], expect: [{ attr: 'aria-selected', of: finance, is: 'true' }] },
      { example: offline, steps: [{ focus: icons }], press: 'Space', before: [{ attr: 'aria-selected', of: icons, is: 'true' }], expect: [{ attr: 'aria-selected', of: icons, is: 'false' }, { attr: 'aria-selected', of: item('Guides'), is: 'true' }] },
      { example: locked, steps: [{ focus: legal }], press: 'Space', expect: [{ attr: 'aria-selected', of: legal, is: 'false' }, { attr: 'aria-selected', of: item('Drafts'), is: 'true' }] },
    ],
  },
  {
    keys: ['Enter'],
    en: 'Clicks the row of the focused item, its `TreeItemLabel`, so the `onClick` of the row runs. In a tree without selection the click also opens or closes an item with children, and in a tree with selection it selects the item, like a click with the pointer; `preventDefault()` in the row\'s `onClick` keeps the item as it is. Does nothing on a disabled item.',
    ru: 'Нажимает на строку элемента в фокусе, его `TreeItemLabel`, поэтому выполняется `onClick` строки. В дереве без выбора нажатие также открывает или закрывает элемент с детьми, а в дереве с выбором выбирает элемент, как нажатие указателем; `preventDefault()` в `onClick` строки оставляет элемент как есть. На отключённом элементе ничего не делает.',
    checks: [
      { example, steps: [{ focus: docs }], press: 'Enter', before: [{ attr: 'aria-expanded', of: docs, is: 'false' }], expect: [{ focused: docs }, { attr: 'aria-expanded', of: docs, is: 'true' }] },
      { example: browser, steps: [{ focus: item('Pricing') }], press: 'Enter', before: [{ hidden: { role: 'heading', name: 'Pricing' } }], expect: [{ visible: { role: 'heading', name: 'Pricing' } }] },
      { example: destination, steps: [{ focus: archive }], press: 'Enter', expect: [{ attr: 'aria-selected', of: archive, is: 'true' }] },
      { example: locked, steps: [{ focus: legal }], press: 'Enter', expect: [{ focused: legal }, { attr: 'aria-selected', of: legal, is: 'false' }, { attr: 'aria-expanded', of: legal, is: 'false' }, { attr: 'aria-selected', of: item('Drafts'), is: 'true' }] },
    ],
  },
  {
    keys: ['Shift+ArrowDown', 'Shift+ArrowUp'],
    en: 'With `multiple`: moves the focus to the next or previous visible item and selects or deselects it.',
    ru: 'С `multiple`: переносит фокус на следующий или предыдущий видимый элемент и выбирает его или снимает выбор.',
    checks: [
      { example: offline, steps: [{ focus: icons }], press: 'Shift+ArrowDown', before: [{ attr: 'aria-selected', of: illustrations, is: 'false' }], expect: [{ focused: illustrations }, { attr: 'aria-selected', of: illustrations, is: 'true' }] },
      { example: offline, steps: [{ focus: icons }], press: 'Shift+ArrowUp', before: [{ attr: 'aria-selected', of: design, is: 'false' }], expect: [{ focused: design }, { attr: 'aria-selected', of: design, is: 'true' }] },
    ],
  },
  {
    keys: ['Shift+Space'],
    en: 'With `multiple`: selects every visible item from the anchor, the last item selected with Space or a click if it is still selected, or else the focused one, to the focused one.',
    ru: 'С `multiple`: выбирает все видимые элементы от опорного — последнего выбранного пробелом или нажатием, если он всё ещё выбран, иначе элемента в фокусе — до элемента в фокусе.',
    checks: [
      { example: offline, steps: [{ focus: icons }, { press: 'Space' }, { press: 'Space' }, { press: 'ArrowDown' }, { press: 'ArrowDown' }], press: 'Shift+Space', before: [{ focused: docsFolder }, { attr: 'aria-selected', of: illustrations, is: 'false' }], expect: [{ attr: 'aria-selected', of: illustrations, is: 'true' }, { attr: 'aria-selected', of: docsFolder, is: 'true' }] },
    ],
  },
  {
    keys: ['Control+Shift+Home', 'Control+Shift+End'],
    en: 'With `multiple`: selects every visible item from the anchor, the last item selected with Space or a click if it is still selected, or else the focused one, to the first or last item, and moves the focus there.',
    ru: 'С `multiple`: выбирает все видимые элементы от опорного — последнего выбранного пробелом или нажатием, если он всё ещё выбран, иначе элемента в фокусе — до первого или последнего и переносит туда фокус.',
    checks: [
      { example: offline, steps: [{ focus: icons }], press: 'Control+Shift+End', expect: [{ focused: releases }, { attr: 'aria-selected', of: illustrations, is: 'true' }, { attr: 'aria-selected', of: releases, is: 'true' }] },
      { example: offline, steps: [{ focus: icons }], press: 'Control+Shift+Home', expect: [{ focused: design }, { attr: 'aria-selected', of: design, is: 'true' }] },
    ],
  },
  {
    keys: ['Control+a'],
    en: 'With `multiple`: selects every enabled item, including the items inside closed items. `Meta+A` on macOS.',
    ru: 'С `multiple`: выбирает все доступные элементы, включая элементы внутри закрытых. На macOS `Meta+A`.',
    checks: [
      { example: offline, steps: [{ focus: icons }], press: 'Control+a', expect: [{ attr: 'aria-selected', of: illustrations, is: 'true' }, { attr: 'aria-selected', of: releases, is: 'true' }, { attr: 'aria-selected', of: item('API reference'), is: 'true' }] },
      { example: offline, steps: [{ focus: design }, { press: 'ArrowLeft' }, { press: 'Control+a' }], press: 'ArrowRight', expect: [{ attr: 'aria-selected', of: illustrations, is: 'true' }, { attr: 'aria-selected', of: design, is: 'true' }] },
    ],
  },
  {
    keys: ['Tab', 'Shift+Tab'],
    en: 'The tree is one tab stop: Tab moves the focus to the selected item, with `multiple` to the first item of `value` that is visible, or to the first item when none is visible, and Shift+Tab moves it out of the tree.',
    ru: 'Дерево — одна остановка табуляции: Tab переносит фокус на выбранный элемент, с `multiple` — на первый видимый элемент из `value`, а если видимых нет — на первый элемент; Shift+Tab выводит фокус из дерева.',
    checks: [
      { example: offline, steps: [{ focus: clear }], press: 'Tab', expect: [{ focused: icons }] },
      { example: offline, steps: [{ focus: illustrations }], press: 'Shift+Tab', expect: [{ focused: clear }] },
    ],
  },
] satisfies KeyboardSpec;
