---
"@vega-ui/react": major
"@vega-ui/widgets": minor
---

The `data-*` styling contract follows one rule: a part sets a `data-*` attribute only when the element has no ARIA attribute or pseudo-class for that state, and a boolean attribute is present when true and absent when false, never `"true"` or `"false"`. Style with `[data-loading]` and `:not([data-overlay])` instead of `[data-loading='true']` and `[data-overlay='false']`. `data-pressed` stays on `Toggle` and `ToggleGroupToggle`, as one selector for both `aria-pressed` and `aria-checked`.

- **Breaking:** attributes that repeated an ARIA state on the same element are removed. Use the ARIA attribute instead:
  - `TabsTab`: `data-selected` → `aria-selected`; `TabsPanel`: `data-selected` → the panel without `hidden`
  - `TreeItem`: `data-expanded`, `data-selected`, `data-disabled` → `aria-expanded`, `aria-selected`, `aria-disabled`; `TreeItemLabel`, `TreeItemTrigger` and `TreeGroup` keep theirs
  - `MenuCheckboxItem`, `MenuRadioItem`: `data-checked` → `aria-checked`
  - `CollapsibleTrigger`, `AccordionTrigger`, `MenuTrigger`, `MenuSubmenuTrigger`, `SelectCombobox`, `ComboboxInput`: `data-open` → `aria-expanded`; `CollapsibleContent`, `AccordionIcon`, `SelectIcon`, `ComboboxIcon` and the `ContextMenuTrigger` area keep `data-open`
  - `WheelPickerColumn`: `data-disabled`, `data-readonly` → `aria-disabled`, `aria-readonly`
  - `PageControlItem`, `PageControlProgress`: `data-active` → `aria-selected`
  - `Toolbar`, `Separator`: `data-orientation` → `aria-orientation`
  - `Calendar`: `data-disabled` → `aria-disabled`
  - `PasswordFieldShownIcon`, `PasswordFieldHiddenIcon`: `data-hidden` → the native `hidden` attribute
  - `Slider`, `SegmentedControlItem`, `FileFieldTrigger`: `data-disabled` → `:has(input:disabled)`, as `Checkbox`, `CheckboxCard` and `TextField` already do
  - `AccordionIcon`, `SelectIcon`, `ComboboxIcon`: `data-open` → `aria-expanded` of the trigger around the icon, `[aria-expanded='true'] > .icon`; `@vega-ui/widgets/combobox` drops the `icon` output
  - `Toast`: `data-front` → `[data-index='0'][data-status='open']`
- **Breaking:** `DialogContent`, `PopoverContent`, `DrawerContent` and `SheetContent` drop the `shadowed` prop and `data-shadowed` / `data-shadow`. `Popover` always has `box-shadow: var(--surface-shadow)`; remove it with `box-shadow: none` in your class. `Dialog`, `Drawer` and `Sheet` have no shadow, as the overlay sets them apart; add one to `DialogContent` or `DrawerContent` with `box-shadow: var(--surface-shadow)`. `Sheet` draws its card on an inner layer, so it takes no shadow.
- **Breaking:** `DialogContent`, `DrawerContent` and `SheetContent` drop the `overlay` prop and `data-overlay`. The backdrop always dims the page; to keep the page visible, set `background: none` on the `::backdrop` through your class. The panel stays modal either way.
- **Breaking:** `DialogContent`, `DrawerContent` and `SheetContent` drop the `blurred` prop and `data-blurred`. `Dialog` and `Drawer` always blur the page behind them; turn it off with `backdrop-filter: none` on the `::backdrop` through your class. `Sheet` does not blur; add `backdrop-filter: blur(16px)` the same way.
- **Breaking:** `Calendar` drops the `compact` prop and `data-compact`: the calendar is always as wide as its content, as `compact` made it. To stretch it, set the width in your class, e.g. `width: 100%`.
- **Breaking:** `fullWidth` and `fullHeight` are removed with `data-full-width` and `data-full-height`. `Progress`, `Meter` and `MeterStack` are always as wide as their container, since a bar has no width of its own; give a narrower one a width in your class. `TextArea` and `Table` keep their native size, and `DrawerContent` is as large as its content; stretch them with `width: 100%` or `height: 100%` in your class.
- **Breaking:** `Table` drops the `edgePadded` prop, `data-edge-padded` and `edgePadded` in `useTableContext()`. Every cell has the same padding, including the first and last cell of a row, as `edgePadded` gave. For cells flush with the table's edges, set `padding-inline-start: 0` on `:first-child` and `padding-inline-end: 0` on `:last-child` cells through your class.
- **Breaking:** `Toast` sets `data-status="close"` instead of `"closing"` while it plays its exit, like `Dialog`, `Drawer`, `Sheet`, `Popover` and `Tooltip`.
- **Breaking:** `SnapScrollerContent` and `PageControlItem` no longer render `data-index`; nothing read it, the scroller knows its items by `index`.
- The widgets render the same attributes with and without React, since `@vega-ui/core` already removed an attribute set to `false`.
